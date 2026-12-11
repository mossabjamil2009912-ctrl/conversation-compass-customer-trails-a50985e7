# فتح منصة أكتس الخارجية داخل نافذة

## المطلوب
عند الضغط على «منصة أكتس» / «فتح منصة أكتس» تفتح النافذة العائمة الرابط:
https://sunwise-engineer-networku.lovable.app
بدلاً من صفحة /acts الداخلية.

## الخطوات
1. تغيير رابط النافذة في الصفحة الرئيسية للوحة التحكم إلى الرابط أعلاه.
2. تغيير رابط النافذة نفسها داخل قسم «منصة أكتس».
3. تجربة الضغط على الزر والتأكد أن النافذة تعرض المنصة الخارجية.

## ملاحظة
المهندسون الذين تعتمدهم في هذه اللوحة لن يظهروا في تلك المنصة لأنها مشروع مستقل ببيانات منفصلة. روابط التقييم تبقى على مشروعك الحالي.

## Technical details
- `src/routes/index.tsx` و `src/components/ActsAdmin.tsx`: `FloatingAppWindow src="/acts"` → `src="https://sunwise-engineer-networku.lovable.app"`.
- If the external site blocks iframe embedding, keep an "open in new tab" fallback in the window.
