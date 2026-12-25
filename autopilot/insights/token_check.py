"""Weekly: does the Meta token still work?"""
from autopilot.common.ctx import Ctx, iso, now, run_main
from autopilot.post.meta import Meta, MetaError


def main():
    c, meta = Ctx(need=("drive",)), Meta()
    try:
        meta.get(meta.page, fields="id")
        meta.get(meta.ig, fields="id")
    except MetaError as e:
        text = "Le token ne marche plus : refais l'étape 4 de MANUAL_STEPS.md." if e.code == 190 else str(e)
        c.alert(f"token-{iso(now())[:10]}", "Token Meta à vérifier", text, "error")
        print("token: refused")
        return 1
    print("token: ok")
    return 0


if __name__ == "__main__":
    run_main("autopilot-token-check", main)
