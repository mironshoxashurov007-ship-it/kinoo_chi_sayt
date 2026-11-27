# Kadr — kino katalogi

GitHub Pages’da ishlaydigan statik sayt. Build yoki alohida server talab qilmaydi.

## Ishlash tartibi

- Botga `/add 123` bilan video yuborilgach, bot uni odatdagidek kanalga e’lon qiladi va sayt katalogiga ham qo‘shadi.
- Saytda film nomi, posteri va kodi ko‘rinadi. Film kartasini bosish Telegram botni o‘sha kino kodi bilan ochadi.
- `/part 123` qism sonini, `/delete 123` esa sayt katalogini ham yangilaydi.
- Bot qayta ishga tushganda, bazasidagi mavjud kinolar ham sayt katalogiga qo‘shiladi.

To‘liq video saytga yuklanmaydi; bot uni Telegram orqali yuboradi.

## Mahalliy serverda tekshirish

Mahalliy bot va sayt bitta kompyuterda ishlashi kerak. `miron/.env` fayliga `SITE_LOCAL_MOVIES_PATH=../movies.json` va `SITE_LOCAL_POSTERS_PATH=../posters` sozlamalari qo‘shilgan. Botni qayta ishga tushiring; sayt ochiq turganda katalog 15 soniya ichida yangilanadi. Bot boshqa serverda ishlasa, u kompyuteringizdagi mahalliy faylni o‘zgartira olmaydi; bunday holatda GitHub ulanishini sozlang.

## GitHub Pages’ga joylash

1. Sayt fayllarini (`index.html`, `style.css`, `polish.css`, `app.js`, `movies.json`, `favicon.svg`, `admin*`) GitHub repository’ning root qismiga yuklang.
2. Repository’da **Settings → Pages** bo‘limini oching.
3. **Deploy from a branch** ni tanlab, `main` branch va `/ (root)` papkasini belgilang, so‘ng saqlang.
4. GitHub Pages bergan havolani oching.

`miron/.env` faylini GitHub’ga yuklamang — unda bot tokeni kabi maxfiy qiymatlar bo‘lishi mumkin. `.gitignore` uni Git orqali yuborilishidan saqlaydi; fayllarni brauzer orqali qo‘lda yuklayotgan bo‘lsangiz, uni tanlamang.

## Botni saytga ulash

Botni ulash bo‘yicha qadamlar [miron/README.md](miron/README.md) faylida. Bot GitHub’ga yozishi uchun sayt repository’ga ruxsatli tokenni bot ishlayotgan host’ning maxfiy environment variables bo‘limiga kiriting. Tokenni GitHub’ga yuklamang va chatga yubormang.

## Kinoni qo‘lda tahrirlash

`admin.html` o‘zgarishlarni faqat shu brauzerda saqlaydi. Ular GitHub’ga avtomatik yuborilmaydi; JSON’ni yuklab, repository’ga qo‘lda joylash kerak. Bot bilan ishlaganda kinoni bot orqali qo‘shing.
