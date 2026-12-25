/**
 * PLAN B, not used: only if the workflow autopilot-collect can no longer read Drive.
 * script.google.com -> New project -> paste this file. Project settings -> Script properties: NOTION_TOKEN, NOTION_REELS_DB, COLLECTION (Autopilot).
 * Triggers -> Add -> function "collect", time-driven, every day, 3am to 4am. Same rules as collect.py: one Notion page per new reel, never twice.
 */
const P = PropertiesService.getScriptProperties();

function collect() {
  const name = P.getProperty('COLLECTION') || 'Autopilot', done = JSON.parse(P.getProperty('DONE') || '[]'), known = known_();
  const it = DriveApp.searchFolders("title contains 'meta-' and trashed = false"), folders = [];
  while (it.hasNext()) { const f = it.next(); if (/^meta-2/.test(f.getName()) && !done.includes(f.getId())) folders.push(f); }
  folders.sort((a, b) => a.getDateCreated() - b.getDateCreated());
  let made = 0;
  for (const f of folders) {
    const file = find_(f, 0);
    if (!file) continue; // still arriving
    const col = JSON.parse(file.getBlob().getDataAsString('UTF-8')).find((c) => value_(c.label_values, 'Name').trim().toLowerCase() === name.toLowerCase());
    for (const m of col ? section_(col.label_values, 'Media') : []) {
      const url = value_(m.dict, 'URL'), code = (url.match(/instagram\.com\/(?:[\w.]+\/)?(?:reel|reels|p|tv)\/([\w-]+)/) || [])[1];
      if (!code || known.has(code)) continue;
      const caption = value_(m.dict, 'Caption'), owner = (section_(m.dict, 'Owner')[0] || {}).dict || [];
      notion_('post', '/pages', {
        parent: { database_id: P.getProperty('NOTION_REELS_DB') },
        properties: { Titre: { title: text_((value_(m.dict, 'Title') || caption || code).split('\n')[0].slice(0, 90)) }, 'ID Instagram': { rich_text: text_(code) }, URL: { url: 'https://www.instagram.com/reel/' + code + '/' },
          Collection: { rich_text: text_(name) }, Statut: { select: { name: 'À analyser' } }, Source: { select: { name: 'Drive' } } },
        children: [{ type: 'heading_2', heading_2: { rich_text: text_('Source') } }, { type: 'paragraph', paragraph: { rich_text: text_('Compte : @' + (value_(owner, 'Username') || value_(owner, 'Name')) + '\n\n' + caption) } }],
      });
      known.add(code); made++;
    }
    done.push(f.getId()); P.setProperty('DONE', JSON.stringify(done.slice(-120)));
  }
  console.log(folders.length + ' exports, ' + made + ' new reels');
}

/** Meta writes UTF-8 as if it were latin-1. */
function fix_(s) { try { return /^[\u0000-\u00ff]*$/.test(s) ? decodeURIComponent(escape(s)) : s; } catch (e) { return s; } }
function value_(rows, label) { const r = rows.find((x) => x.label === label) || {}; return fix_(r.href || r.value || ''); }
function section_(rows, title) { return (rows.find((x) => x.title === title) || {}).dict || []; }
function text_(s) { return (s.match(/[\s\S]{1,1900}/g) || []).map((c) => ({ type: 'text', text: { content: c } })); }
function find_(folder, depth) {
  const f = folder.getFilesByName('saved_collections.json');
  if (f.hasNext()) return f.next();
  for (const it = folder.getFolders(); depth < 5 && it.hasNext();) { const d = it.next(), r = d.getName() === 'media' ? null : find_(d, depth + 1); if (r) return r; }
  return null;
}
function notion_(method, path, body) {
  Utilities.sleep(350);
  return JSON.parse(UrlFetchApp.fetch('https://api.notion.com/v1' + path, { method, contentType: 'application/json', payload: JSON.stringify(body),
    headers: { Authorization: 'Bearer ' + P.getProperty('NOTION_TOKEN'), 'Notion-Version': '2022-06-28' } }).getContentText());
}
function known_() {
  const out = new Set();
  for (let cur; ;) {
    const r = notion_('post', '/databases/' + P.getProperty('NOTION_REELS_DB') + '/query', cur ? { page_size: 100, start_cursor: cur } : { page_size: 100 });
    r.results.forEach((p) => out.add(p.properties['ID Instagram'].rich_text.map((t) => t.plain_text).join('')));
    if (!r.has_more) return out;
    cur = r.next_cursor;
  }
}
