# Reel Autopilot : tes étapes

Tout se fait dans le navigateur. Compte environ **1 h 45** en tout, en une ou plusieurs fois. Suis l'ordre : certaines étapes ont besoin de la précédente.

**Les tokens** se collent seulement dans les formulaires de GitHub, Vercel et cron-job.org. Jamais dans un chat. Garde-les dans ton gestionnaire de mots de passe pendant la mise en place : Google, Notion et le mot de passe servent à deux endroits.

Deux pages reviennent souvent :
- **Secrets GitHub** : https://github.com/anassajrx/khaam-reminder/settings/secrets/actions → New repository secret
- **Actions** : https://github.com/anassajrx/khaam-reminder/actions

Pas de query Supabase : le système n'utilise pas Supabase.

---

## 1. Google Drive · 10 min

On reprend l'app `video-platform` d'Edit in Cloud.

1. https://console.cloud.google.com → projet `video-platform` → **Google Auth Platform → Clients** → ouvre le client `video-platform`. Note le **Client ID**. Si le Client secret n'est plus visible, crée un nouveau secret sur cette page et **garde l'ancien actif** : Edit in Cloud s'en sert.
2. https://developers.google.com/oauthplayground → ⚙️ en haut à droite → coche **Use your own OAuth credentials** → colle les deux valeurs → Close.
3. Dans « Input your own scopes », colle `https://www.googleapis.com/auth/drive` → **Authorize APIs** → ton compte → Advanced → Go to video-platform → coche tout → Continue.
4. **Exchange authorization code for tokens** → copie le **Refresh token** (il commence par `1//`).
5. Secrets GitHub : `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`.

Choisis le compte Google qui reçoit l'export Meta.

## 2. Protéger le repo public · 1 min

https://github.com/anassajrx/khaam-reminder/settings/actions → partie « Approval for running fork pull request workflows from contributors » → **Require approval for all external contributors** → Save.

## 3. App Meta · 10 min

1. https://developers.facebook.com/apps → **Create app** → nom `reel-autopilot`. Ne touche pas à Progmax Reach.
2. Choisis le cas d'usage qui donne accès à l'API Instagram **avec Facebook Login**. Laisse l'app en **mode développement**.
3. Vérifie que ces permissions sont ajoutées : `instagram_basic`, `instagram_content_publish`, `instagram_manage_insights`, `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`. Ajoute `business_management` seulement si ta Page est dans un portefeuille Business.

Les noms des boutons changent souvent chez Meta. Si un écran ne correspond pas, envoie-moi une capture sans token visible.

## 4. Token de la Page · 10 min

1. https://developers.facebook.com/tools/explorer → app `reel-autopilot` → **Generate Access Token** avec les permissions de l'étape 3 → choisis ta Page et @anass.savvy.
2. https://developers.facebook.com/tools/debug/accesstoken → colle ce token → Debug → **Extend Access Token** → copie le token long.
3. Retour dans l'Explorer : colle le token long, lance `me/accounts`. Copie le `access_token` de ta Page et son `id`.
4. Remets le token de la Page dans le Debugger : il doit afficher **Expires : Never**. Sinon, recommence au point 2.
5. Dans l'Explorer, lance `ID_DE_LA_PAGE?fields=instagram_business_account`. L'`id` affiché est ton id Instagram.
6. Secrets GitHub : `META_PAGE_TOKEN`, `FB_PAGE_ID`, `IG_USER_ID`.

## 5. Les autres secrets GitHub · 15 min

| Secret | Où le trouver |
|---|---|
| `CONTENT_OS_TOKEN` | https://github.com/settings/personal-access-tokens/new → seulement le repo `content-os` → **Contents : Read and write**, **Actions : Read-only** |
| `CLAUDE_CODE_OAUTH_TOKEN` | https://github.com/codespaces → un codespace sur `khaam-reminder` → dans son terminal `npm i -g @anthropic-ai/claude-code && claude setup-token` → connecte-toi → copie le token. Supprime ensuite le codespace |
| `NTFY_TOPIC` | Facultatif, seulement si tu veux aussi ntfy : un nom long et impossible à deviner |

Le reste (`NOTION_*`, `CRONJOB_*`, `VAPID_PRIVATE_KEY`) vient aux étapes 6, 7 et 8. Les `WA_*` existent déjà. `MIRROR_TOKEN` n'est pas nécessaire. Note les dates de fin des tokens GitHub.

## 6. Notion · 5 min

1. https://www.notion.so/my-integrations → New integration → `reel-autopilot`, accès lecture, modification et insertion → copie le token → secret GitHub `NOTION_TOKEN`.
2. Crée une page vide dans Notion, par exemple « Reel Autopilot ». Sur cette page : ••• → Connections → ajoute `reel-autopilot`. **Partage une seule page.**
3. Actions → **autopilot-setup-notion** → Run workflow, branche `video-studio`. Ouvre le résultat : il affiche `NOTION_REELS_DB = …`.
4. Secret GitHub `NOTION_REELS_DB` avec cette valeur.

## 7. Dashboard sur Vercel · 15 min

1. Token pour le site : https://github.com/settings/personal-access-tokens/new → seulement `khaam-reminder` → **Actions : Read and write**, **Contents : Read-only**.
2. https://vercel.com/new → importe `khaam-reminder` → **Root Directory** : `autopilot/web`.
3. Variables :

| Nom | Valeur |
|---|---|
| `APP_PASSWORD` | ton mot de passe pour ouvrir le site, long |
| `APP_SECRET` | un texte au hasard d'environ 40 caractères |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN` | comme à l'étape 1 |
| `NOTION_TOKEN`, `NOTION_REELS_DB` | comme à l'étape 6 |
| `GITHUB_TOKEN` | le token du point 1 |
| `GITHUB_REPO` | `anassajrx/khaam-reminder` |
| `GITHUB_REF` | `video-studio` |

4. **Deploy**. Vercel prend tout seul la branche `video-studio`, car c'est la branche par défaut du repo.
5. Ouvre le site → **Réglages → Notifications → Créer deux clés**. Mets `VAPID_PUBLIC_KEY` dans Vercel et `VAPID_PRIVATE_KEY` dans les secrets GitHub. Redéploie (Deployments → ••• → Redeploy).
6. Pour éviter un déploiement à chaque push de Create Shorts : Settings → Git → **Ignored Build Step** → Custom → `git diff --quiet HEAD^ HEAD -- .`

## 8. cron-job.org · 5 min

1. https://cron-job.org → compte gratuit → Settings → crée une clé API → secret GitHub `CRONJOB_API_KEY`.
2. Un nouveau token GitHub, seulement `khaam-reminder`, **Actions : Read and write** → secret `CRONJOB_GITHUB_TOKEN`.
3. Actions → **autopilot-cron-sync** → Run workflow, branche `video-studio`. Tu dois voir 4 jobs sur cron-job.org : 12:00, 12:20, 20:00 et 20:20. Celui de +20 minutes rattrape un créneau raté, il ne publie jamais deux fois.

## 9. Collection Instagram · 2 min

Dans l'app Instagram, crée la collection **Autopilot** et mets-y les reels à utiliser. Elle n'existe pas encore dans ton export du 24 décembre.

## 10. Canal Duet content · 3 min

Ouvre [`autopilot/duet/content-channel-task.md`](duet/content-channel-task.md), copie tout ce qui est sous la ligne, colle-le dans le canal content. La base Notion « Reels » doit être visible par le connecteur Notion de ce canal.

## 11. Session Create Shorts · 1 min

Ouvre la session Create Shorts et ajoute le repo `khaam-reminder` avec accès en écriture. Elle a déjà `content-os`.

## 12. Moteur A, le principal · ton « oui »

La tâche programmée **Autopilot moteur A** n'est pas encore créée. Réponds « oui » dans la session Reel Autopilot et elle le sera : elle réveille Create Shorts toutes les heures de 9:17 à 22:17, un reel par réveil.

Pour la mettre en pause : https://claude.ai/code → tâches programmées → Autopilot moteur A → désactiver. Ou, dans le dashboard, Réglages → éteindre le moteur A : elle se réveille encore, mais ne prend plus de reel.

Fais les étapes 1 à 6 et 11 avant : sans elles, elle se réveille pour rien et use ta limite Claude.

## 13. Moteur B, éteint par défaut · ton « oui »

Même principe, avec une session neuve à chaque fois. Elle a besoin d'un environnement avec `content-os` et `khaam-reminder` en écriture, dont le réseau autorise `huggingface.co` : le modèle qui trouve le temps de chaque mot se télécharge de là, et l'environnement Default le bloque (vérifié). Je te propose cet environnement à approuver quand tu dis « oui ». Elle n'a besoin ni du connecteur Notion ni de `NOTION_TOKEN`. Attends d'avoir comparé un reel de B avec un reel de A avant de l'activer.

## 14. Dashboard sur l'iPhone · 3 min

1. Ouvre le site dans Safari → Partager → **Sur l'écran d'accueil** → ouvre l'app depuis l'icône.
2. Réglages → **Activer sur cet appareil** → autorise les notifications.
3. Réglages → tape tes **hashtags fixes** → Enregistrer. Sans eux, Live refuse de s'allumer.

## 15. Tester la configuration · 5 min

Réglages → **Tester la configuration**. Attends 3 minutes et recharge. Chaque ligne rouge dit quoi corriger. Recommence jusqu'à ce que tout soit vert. Rien n'est publié.

Ensuite, dans Accueil : **Essai à blanc du prochain post**.

## 16. Premier vrai post · 10 min

1. Vérifie dans **File** quel reel part au prochain créneau.
2. Accueil → allume **Live**.
3. Après le créneau, regarde dans l'app Instagram : le reel est bien un **trial**, l'image est nette, le son est bon. Regarde aussi la Page Facebook.
4. Un problème ? Allume **Pause publication** tout de suite.

---

## Tous les jours

- **Deux fois par semaine** : Scripts → corrige, « Copier pour ElevenLabs », ajoute la voix, « Envoyer au montage ».
- **48 h après un post** : une notification te dit si le trial mérite d'être partagé. Partage-le dans l'app, puis touche « J'ai partagé à tout le monde ».
