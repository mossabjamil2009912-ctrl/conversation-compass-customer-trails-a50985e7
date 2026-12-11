# حفظ كل شيء في مستودع واحد على GitHub (7e2f3471)

## الهدف
يصبح مستودع `conversation-compass-customer-trails-7e2f3471` هو المكان الوحيد الذي يحفظ: الكود، وكل بيانات قاعدة البيانات، وكل الملفات المرفوعة (الكتالوجات والمرفقات وملفات الدراسات).

## الخطوات
1. **الكود:** رفع آخر نسخة من التطبيق (مع حركة الشعار وكل التعديلات الأخيرة) إلى المستودع.
2. **قاعدة البيانات:** أخذ نسخة كاملة حديثة من كل الجداول (العملاء، الرسائل، العروض، الكتالوجات، المهندسين، فريق المستخدم…) مع هيكل الجداول، ورفعها إلى المستودع.
3. **الملفات:** رفع كل الملفات المخزنة (168 ملفاً تقريباً: الكتالوجات PDF والمرفقات) مع قائمة توضح مكان كل ملف، لكي تُسترجع بالكامل عند أي نقل.
4. **الحفظ اليومي:** تحويل الحفظ التلقائي اليومي من المستودع القديم 5debadd3 إلى هذا المستودع، فيبقى مستودعاً واحداً فقط.
5. **التحقق:** مقارنة عدد الصفوف والملفات في المستودع مع ما في التطبيق.

## ملاحظات
- كلمات المرور والمفاتيح السرية لا تُحفظ في GitHub حفاظاً على الأمان؛ تبقى في إعدادات المشروع.
- أي ملف أكبر من 100 ميجا لا يقبله GitHub، وسأخبرك به إن وجد.

## Technical details
- Code: push the current tree (excluding .env, node_modules, .git) to the repo's default branch via the GitHub connector (Git Data API: blobs → tree → commit → update ref), one commit.
- DB: `bun scripts/export-data.mjs` → `data/backup/*.json` + `_schema.json`; include them in the same commit.
- Storage: download all objects from `catalogs`, `crm-attachments`, `study-files` into `data/storage/<bucket>/` + `manifest.json` (format read by `scripts/import-storage.mjs`); large binaries uploaded as base64 blobs.
- `src/routes/api/public/jobs/github-backup.ts`: `REPO` → 7e2f3471; update `scripts/AGENTS.md` note.
- Verify with GitHub tree listing counts vs DB/storage counts.
