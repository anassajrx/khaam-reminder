# Fidelity Cards reel, real app screens (24 Dec 2026)

Taken from the live app https://wallet-ma.vercel.app in a 500 px wide phone-size window, Arabic UI. Test data only: the demo café "Café Démo" and a test card named Sara. The landing page card (مقهى الفنون, Sara, 6 of 10) is the app's own built-in sample.

| File | Screen |
|---|---|
| 01-landing-ar.png | Landing page, top: "البطاقة التي تُعيد زبناءك إليك", buttons "إنشاء بطاقتي" and "فضاء التاجر", dark sample card with 6 of 10 ☕ stamps |
| 02-landing-ar-full.png | Landing page, whole: plus the blue band "سهل لك، سهل لهم" with three features |
| 03-join-ar-empty.jpg | Join page of the demo café: brown card 0 of 10, "بطاقتك في 10 ثوانٍ", fields الاسم and الهاتف (اختياري), button "احصل على بطاقتي" |
| 04-join-ar-name-typed.jpg | Same, with "Sara" typed |
| 05-card-ar-0-stamps.jpg | Customer card page: card with Sara, "المتبقي 10 للحصول على: قهوة مجانية", the card QR, "احتفظ ببطاقتك في متناول يدك" |
| 06-card-ar-full.png | Customer card page, whole: plus buttons "إضافة إلى الشاشة الرئيسية" and "تفعيل الإشعارات" |
| 07-staff-login-ar.jpg | Shop login: "مرحبًا بعودتك" |

## Staff screens to rebuild in code (behind the login, not screenshotted)
Exact Arabic text from the app (lib/ar.ts in anassajrx/wallet-cards):
- Stamp page: button "إضافة ختم" (add a stamp), "تقديم المكافأة" (give the reward), "تم تقديم المكافأة 🎉", history list.
- Push after a stamp: title "Café Démo", body "الأختام: +1. المتبقي 4 للحصول على: قهوة مجانية."
- Push reward ready: title "🎁 Café Démo", body "مكافأتك جاهزة: قهوة مجانية!"
- Messages page: tab "الرسائل", fields "العنوان" and "الرسالة", send button "إرسال إلى الزبناء (24)", success "تم إرسال الرسالة. عدد الزبناء: 24". Example offer: "عرض اليوم" / "قهوة ثانية بنص الثمن اليوم".
- Shop home: two numbers, customer cards and visits over 7 days (French keys "cartes clients", "passages sur 7 jours"; Arabic: "بطاقات الزبناء" and "زيارات خلال 7 أيام").
- Card editor: "لون البطاقة" (card colour), "لون النص" (text colour), "أيقونة الختم (إيموجي)" (stamp emoji), "المكافأة" (reward), live card preview.
- Bottom tabs in the shop app: "الرئيسية" (home), "QR codes", "مسح" (scan), "الرسائل" (messages), "الإعدادات" (settings).

Design tokens (app/globals.css): blue #5196fe, ember #f9754e (one main action per page), ink #1b1d20, paper #fff, parchment #f2f1ec panels, sand #e1dfd8, 24 px card radius, pill buttons, Inter and IBM Plex Sans Arabic.
