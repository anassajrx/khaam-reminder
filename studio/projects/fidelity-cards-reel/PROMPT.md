New 9:16 reel: "Fidelity Cards, a free loyalty card app for any shop" (Darija promo), about 50 seconds. My ElevenLabs voice-over will be attached in this session and is the only speech track; time everything to it. This is a promo for my own free app: energetic, excited, confident, every benefit shown, no caveats.

THE APP (real, live)
- Live site: https://wallet-ma.vercel.app (public repo anassajrx/wallet-cards, Next.js). Customers scan a QR at the counter, type their first name, get a loyalty card on their phone (no app download), add it to the Home Screen; the shop's phone scans the card and adds a stamp; push notifications for stamps, reward ready, and offers sent by the shop; card editor for colours, stamp emoji and reward; shop home shows customer cards and visits over 7 days. French and Arabic UI: use the ARABIC UI everywhere.
- REAL SCREENSHOTS (taken today from the live site, test card "Sara" in the demo café, no real customer data): repo anassajrx/khaam-reminder, branch video-studio, folder studio/projects/fidelity-cards-reel/screens/ (README.md there lists each file and the exact Arabic text for the staff screens):
  01-landing-ar.png, 02-landing-ar-full.png (landing with the dark "مقهى الفنون" card, 6 of 10 coffee stamps), 03-join-ar-empty.jpg, 04-join-ar-name-typed.jpg (join page "بطاقتك في 10 ثوانٍ", brown Café Démo card), 05-card-ar-0-stamps.jpg, 06-card-ar-full.png (customer card page with QR, "إضافة إلى الشاشة الرئيسية", "تفعيل الإشعارات"), 07-staff-login-ar.jpg.
- Use these screenshots as the phone screens (inside a realistic phone frame), with UI-like animation on top (stamps popping into the empty circles, typing, buttons pressed, notifications sliding down). The staff screens behind the login (stamp page, messages page, card editor, shop home) are not in the screenshots: rebuild them in code to match the real app exactly, using the README's exact Arabic strings and the app's design tokens (white paper, blue #5196fe buttons, ember #f9754e main action, parchment #f2f1ec panels, ink #1b1d20, 24px card radius, pill buttons, IBM Plex Sans Arabic). If you want, read the real components in the wallet-cards repo (app/staff/*, components/LoyaltyCard.tsx, app/globals.css) for layout. No made-up features.

LOOK
- Minimalist and premium, like Claude's marketing ebooks: warm paper background, clean white cards with soft shadows, the app's blue and ember as accents, black caption pills. No neon, no glow grids.
- Suited stickman Anass (black hair, suit, no hoodie, no "anass.savvy" text) presents and reacts: confident, excited, like promoting something he loves. He holds or points at the phone; the phone screens are the hero.
- Simple stickman shop scenes: a café counter, a barber chair, a small shop, with stickman customers.

SCRIPT (v7, voice-over follows exactly this)
```
[energetic] المهم في أي مشروع، ماشي هو يجي عندك الزبون، ولكن هو الزبون يجي ويعاود يرجع
[excited] وغادي نعطيك واحد app free، كتخلي الزبناء ديالك يرجعو، بلا ما تخلص حتى درهم
كتعطي لكل زبون loyalty card فالتيليفون ديالو، وكل مرة كيرجع كياخد stamp، حتى ياخد الهدية ديالو
والزبون اللي عندو سبب يرجع، كيرجع، كيشري عاود، وكيجيب معاه صحابو
وماشي card ديال الكاغيط اللي كتضيع، الـ card ديالو كتبقى ديما فالتيليفون، والحانوت ديالك ديما فبالو
[excited] وفاش كتوجد الهدية ديالو، كيوصلو notification، وكيجي يدِّيها
عندك offer ديال اليوم؟ بضغطة وحدة كيوصل notification لكاع الزبناء ديالك، بلا SMS وبلا إشهار
[confident] وكتعرف شحال من زبون عندك، وشحال من واحد رجع فسبع يام اللي فاتو
وكلشي ساهل، الزبون ما كيدير download لحتى app، وانتا ما خاصك حتى machine، غير التيليفون ديالك
والـ card كتجي باللون ديالك والهدية اللي بغيتي، بحال إلى هي الـ app ديال الحانوت ديالك
[energetic] قهوة، حلاق، حانوت، أي مشروع، والـ app free
حيت المهم ماشي يجي الزبون، المهم يعاود يرجع
كتب FIDELITY فالـ comments، ونصيفط ليك الـ link والـ guide، وبدا اليوم
```

BEATS (follow the voice-over)
1. Hook "the customer comes and comes back": first frame already readable. A stickman customer walks into a café; a visit counter on the door shows "1"; he walks out and in again, the counter jumps 2, 3, 4 with a ding each time. Hook text: "يعاود يرجع".
2. "Free app, without paying a dirham": Anass pulls out a phone showing the landing screenshot (01); a big "FREE" chip and "0 درهم" pop next to it.
3. "Loyalty card on the phone, a stamp each visit": phone with the customer card (05, empty circles); coffee stamps pop in one by one up to 6 (match the landing card 02 look), reward "قهوة مجانية" glows.
4. "Comes back, buys again, brings friends": the customer returns with two stickman friends, each pulling out a phone with a card.
5. "Not the paper card that gets lost": a paper stamp card falls from a pocket and drifts away; the phone card stays bright in his hand. The shop sign stays in a thought bubble above his head ("ديما فبالو").
6. "Reward notification, he comes to take it": card full 10 of 10; a lock screen notification slides down: title "🎁 Café Démo", body "مكافأتك جاهزة: قهوة مجانية!"; the customer walks back in.
7. "Offer of the day, one tap to all customers": the owner's phone on the rebuilt messages page (title "رسائل"), types a short offer, taps "إرسال إلى الزبناء", then a grid of customer phones each light up with the notification. Small crossed-out SMS and megaphone icons.
8. "Know how many customers, how many came back in 7 days": the rebuilt shop home with the two numbers counting up (customer cards, visits over 7 days).
9. "Simple, no download, no machine, only your phone": an app-store icon and a card terminal get crossed out and slide away; only the owner's phone stays.
10. "Your colours and your reward": the rebuilt card editor, the card preview changes colour (brown, dark, blue) and stamp emoji (☕, ✂️, 🛍️) live.
11. "Café, barber, shop, any business, free": three quick scenes (café counter, barber chair, shop), each with its own card colour and emoji; "FREE" chip again.
12. Callback "what matters is coming back": the door counter from the hook keeps climbing, 10, 25, 50.
13. CTA: real-looking Instagram comment box, "FIDELITY" gets typed and sent, held 4 to 5 s; Anass points at camera.

SETUP
Pull the latest main of content-os. Read MY_PROFILE.md, QUICK_START.md, workflows/video-style-guide.md and reel-directing-skill.md first. New folder studio/projects/fidelity-cards-reel/ (screens/ is already there). Reuse your latest engine and fixes and the stickman-reel skill. Whisper (medium) my voice-over for word timing.

SOUND
Voice clearly on top. Upbeat, warm, premium music. SFX on every visual event: door ding on each visit, stamp pops, typing, button taps, notification sounds, paper rustle, whoosh on the crossed-out icons, counter ticks, send swoosh on the CTA. No noise beds. -14 LUFS.

MISTAKES FROM THE LAST REELS, DON'T REPEAT THEM
- Nothing passes in front of Anass by accident; props and Anass never share space.
- No overlapping text or elements, no label cut off or outside its box, no captions over a screen's key info.
- Camera: one slow eased move per beat, no zoom punches, no whip blur, no shake.
- Vary shot sizes (wide, medium, close on the phone, insert on a stamp).
- No first-frame flash: open straight on the hook frame.
- The hook subject must be readable in the first second.
- Every idea is shown, not only said.
- No drawn guess where a real screen exists: use the screenshots; rebuilt staff screens must match the real app's text and style.
- Arabic text renders right to left and is never broken into separate letters.

QUALITY GATES
- Send me one storyboard image first, then go straight on to the full MP4 without waiting for my approval. Look at the storyboard yourself: overlaps, clipped items, text outside boxes, objects in front of Anass. Fix, re-check, score it on the Director's Scale (28/36 minimum, say the score).
- Check stills every 1 s of the final render; fix before sending.
- Captions: 2 to 3 word black pills, current word in yellow, inside the safe zone, never over the phone screen's key info.
- Give me a tight time estimate when you start.
- Deliver the MP4 here and say where it is.
