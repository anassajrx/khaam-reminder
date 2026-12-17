#!/usr/bin/env python3
"""Ring ANASS on WhatsApp and hang up by itself (a "call me when you finish" ping).

Uses the official WhatsApp Cloud API Calling API (business-initiated call).
Reads everything from the environment, never prints the token or the number:
  WA_TOKEN            permanent system user token
  WA_PHONE_NUMBER_ID  the business phone number ID (API Setup page)
  WA_MY_NUMBER        the number to ring, country code first, digits only
Actions:
  call            ring for RING_SECONDS (default 15), then hang up
  enable-calling  switch calling on for the business number
  ask-permission  send the "allow calls" request (needs an open 24h chat:
                  message the business number from your phone first)
  check           show whether calls are allowed right now
If a secret is missing, it prints a notice and exits 0 so nothing else fails.
"""
import asyncio, json, os, sys, urllib.error, urllib.request

GRAPH = "https://graph.facebook.com/" + os.environ.get("WA_GRAPH_VERSION", "v23.0")
TOKEN = os.environ.get("WA_TOKEN", "").strip()
PNID = os.environ.get("WA_PHONE_NUMBER_ID", "").strip()
TO = "".join(c for c in os.environ.get("WA_MY_NUMBER", "") if c.isdigit())


def api(method, path, body=None):
    req = urllib.request.Request(
        f"{GRAPH}/{PNID}/{path}", method=method,
        data=json.dumps(body).encode() if body is not None else None,
        headers={"Authorization": f"Bearer {TOKEN}", "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status, json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        try:
            return e.code, json.loads(e.read() or b"{}")
        except Exception:
            return e.code, {}


def note(msg):
    print(msg)
    print(f"::notice::{msg}")


def show(label, status, data):
    err = data.get("error") if isinstance(data, dict) else None
    if err:
        print(f"::warning::{label} failed (HTTP {status}): code {err.get('code')} "
              f"{err.get('error_subcode', '')} {err.get('message', '')} "
              f"{(err.get('error_data') or {}).get('details', '')}".strip())
        return False
    note(f"{label}: ok")
    return True


async def make_offer():
    from aiortc import RTCPeerConnection, RTCConfiguration, RTCIceServer
    from aiortc.mediastreams import AudioStreamTrack  # silent audio
    pc = RTCPeerConnection(RTCConfiguration([RTCIceServer("stun:stun.l.google.com:19302")]))
    pc.addTransceiver(AudioStreamTrack(), direction="sendrecv")
    await pc.setLocalDescription(await pc.createOffer())  # waits for ICE gathering
    # keep one sha-256 fingerprint, like Meta's sample offer
    lines = [l for l in pc.localDescription.sdp.split("\r\n")
             if not (l.startswith("a=fingerprint:") and not l.startswith("a=fingerprint:sha-256"))]
    return pc, "\r\n".join(lines)


async def call(ring_seconds, reason):
    pc, sdp = await make_offer()
    body = {"messaging_product": "whatsapp", "to": TO, "action": "connect",
            "session": {"sdp_type": "offer", "sdp": sdp}}
    if reason:
        body["biz_opaque_callback_data"] = reason[:500]
    status, data = api("POST", "calls", body)
    if not show("Start call", status, data):
        code = (data.get("error") or {}).get("code")
        if code == 138006:
            print("::warning::No call permission yet. Run the ask-permission action, then tap Allow (choose Always).")
        await pc.close()
        return
    call_id = (data.get("calls") or [{}])[0].get("id")
    print(f"Ringing for {ring_seconds}s...")
    await asyncio.sleep(ring_seconds)
    if call_id:
        show("Hang up", *api("POST", "calls", {"messaging_product": "whatsapp",
                                                "call_id": call_id, "action": "terminate"}))
    await pc.close()


def graph_get(path):
    req = urllib.request.Request(f"{GRAPH}/{path}", headers={"Authorization": f"Bearer {TOKEN}"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        try:
            return json.loads(e.read() or b"{}")
        except Exception:
            return {}


def list_numbers():
    """Lists the numbers this token can reach, so the right Phone number ID can be picked."""
    dbg = graph_get(f"debug_token?input_token={TOKEN}")
    wabas = set()
    for sc in (dbg.get("data") or {}).get("granular_scopes") or []:
        if sc.get("scope", "").startswith("whatsapp_business"):
            wabas.update(sc.get("target_ids") or [])
    if dbg.get("error"):
        note(f"Token check: {dbg['error'].get('message')}")
    note("Token scopes: " + ", ".join(sc.get("scope", "") for sc in (dbg.get("data") or {}).get("granular_scopes") or []))
    me = graph_get("me?fields=id,name")
    if me.get("id"):
        for edge in ("assigned_whatsapp_business_accounts",):
            d = graph_get(f"{me['id']}/{edge}?fields=id,name")
            for a in d.get("data") or []:
                wabas.add(a.get("id"))
            if d.get("error"):
                note(f"{edge}: {d['error'].get('message')}")
    if not wabas:
        note("No WhatsApp accounts found for this token")
    for w in sorted(wabas):
        data = graph_get(f"{w}/phone_numbers?fields=id,display_phone_number,verified_name,status,platform_type")
        for n in data.get("data") or []:
            num = "".join(c for c in str(n.get("display_phone_number", "")) if c.isdigit())
            note(f"{n.get('verified_name')} | ends in {num[-4:]} | status {n.get('status')} | "
                 f"platform {n.get('platform_type')} | Phone number ID {n.get('id')}")
        if data.get("error"):
            note(f"Account {w}: {data['error'].get('message')}")


def main():
    action = (sys.argv[1] if len(sys.argv) > 1 else "call").strip()
    if action == "numbers" and TOKEN:
        list_numbers()
        return
    if not (TOKEN and PNID and TO):
        print("::notice::WhatsApp ring skipped: add the secrets WA_TOKEN, WA_PHONE_NUMBER_ID and WA_MY_NUMBER.")
        return
    if action == "call":
        ring = int(os.environ.get("RING_SECONDS") or 15)
        asyncio.run(call(max(5, min(ring, 45)), os.environ.get("REASON", "")))
    elif action == "enable-calling":
        show("Enable calling", *api("POST", "settings", {"calling": {"status": "ENABLED"}}))
    elif action == "ask-permission":
        show("Send call permission request", *api("POST", "messages", {
            "messaging_product": "whatsapp", "recipient_type": "individual", "to": TO,
            "type": "interactive", "interactive": {
                "type": "call_permission_request",
                "body": {"text": "Allow calls so I can ring you when your work is done. Choose Always."},
                "action": {"name": "call_permission_request"}}}))
    elif action == "check":
        status, data = api("GET", f"call_permissions?user_wa_id={TO}")
        if show("Check permission", status, data):
            note(f"Permission: {(data.get('permission') or {}).get('status')}")
            for a in data.get("actions") or []:
                note(f"{a.get('action_name')}: {'allowed' if a.get('can_perform_action') else 'not allowed now'}")
        status, data = api("GET", "settings")
        if show("Read settings", status, data):
            note(f"Calling: {(data.get('calling') or {}).get('status')}")
    elif action == "info":
        status, data = api("GET", "?fields=display_phone_number,verified_name,status,platform_type,"
                                  "code_verification_status,name_status,quality_rating,messaging_limit_tier,"
                                  "is_on_biz_app,throughput")
        if show("Read number", status, data):
            num = "".join(c for c in str(data.pop("display_phone_number", "")) if c.isdigit())
            data.pop("id", None)
            note(f"Number ends in {num[-4:]}")
            for k, v in data.items():
                note(f"{k}: {v}")
    else:
        print(f"::warning::Unknown action {action!r}")


if __name__ == "__main__":
    main()
