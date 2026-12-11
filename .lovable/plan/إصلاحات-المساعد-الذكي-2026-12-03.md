# إصلاحات المساعد الذكي

## 1. الكتالوجات لا تُرسل — السبب
بيانات الكتالوجات موجودة (64 كتالوج مع ملخصاتها)، لكن **ملفات PDF نفسها غير موجودة** في التخزين (0 ملف). المساعد يجد الكتالوج المناسب ثم لا يجد ملفاً يرسله.
الملفات لم تكن في المستودع الجديد، وهي موجودة في المستودع القديم `...-5debadd3` داخل `data/storage/`.

الخطوات:
- سحب `data/storage/` من المستودع القديم ورفع كل الملفات (الكتالوجات والمرفقات) إلى التخزين بنفس المسارات المسجلة، عبر سكربت المشروع `import-storage.mjs`.
- التأكد أن كل كتالوج له ملف، وذكر أي كتالوج بقي بدون ملف لترفعه يدوياً.
- تجربة: طلب كتالوج من المساعد والتأكد أنه يصل.

## 2. إجابات مختصرة
- تعديل تعليمات المساعد ليجيب بجمل قليلة ومباشرة (حوالي 2–3 أسطر)، بدون مقدمات أو تكرار، ويفصّل فقط إذا طلب العميل ذلك.

## 3. شكل النافذة
- إطار النافذة: أحمر وأزرق بدلاً من الأسود/الرمادي (إطار متدرج أحمر ← أزرق).
- العرض: أقل بحوالي 2 سم (من 400 إلى حوالي 325 بكسل على الكمبيوتر، وهامش أكبر على الجوال).
- الطول: أكثر بحوالي 2 سم (زيادة حوالي 75 بكسل، بدون تجاوز طول الشاشة).

## Technical details
- Storage: `scripts/import-storage.mjs` with `data/storage/<bucket>/` + `manifest.json` from repo 5debadd3 (clone to /tmp, copy into data/storage), buckets `catalogs`, `crm-attachments`; compare `catalogs.file_path` vs `storage.objects`.
- Brevity: system prompt in `src/lib/catalog-assistant.server.ts` (and token limit if set).
- Window: `src/components/catalogs/CatalogAssistant.tsx` line ~138: `sm:w-[400px]` → `sm:w-[324px]`, `inset-x-3` → `inset-x-[40px]` on mobile, `h-[78vh]` → `h-[min(calc(78vh+76px),calc(100vh-24px))]`, border → red/blue gradient frame.
