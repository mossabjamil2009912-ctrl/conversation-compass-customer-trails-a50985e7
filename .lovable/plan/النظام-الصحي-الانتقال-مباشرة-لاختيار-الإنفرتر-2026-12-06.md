# النظام الصحي: الانتقال مباشرة لاختيار الإنفرتر

## الهدف
بعد شاشة «ملخص الاحتياج» والضغط على «متابعة لعرض السعر»، ينتقل المستخدم فوراً إلى شاشة اختيار نوع الإنفرتر (الماركة/الحجم)، بدون المرور بخطوات الاستهلاك اليومي ونسبة الليل/النهار وإعادة إدخال الأرقام.

## ما سيحدث
- الاستهلاك اليومي ونسبة الليل وأقصى حمل تُؤخذ تلقائياً من الملخص (مثل 4594 kWh و910 kW).
- يتم الحساب مباشرة وتظهر خيارات الإنفرتر (مع سؤال الجهد عالي/منخفض إن كان مطلوباً قبلها، الجهد العالي أولاً كالعادة).
- زر «رجوع» من شاشة الإنفرتر يعيد إلى ملخص الاحتياج.
- بعد اختيار الإنفرتر يكمل المسار كما هو (البطاريات، الإضافات، عرض السعر).

## Technical details
- `medDone` in `QuoteBuilder.tsx`: after setting daily/dn/medLoad, mark the kWh input as validated (`setValOk(true)`, `setDnPicked(true)`, chosen preset = medical nightPct) and trigger the same compute that the kWh "next" button runs, so `invs`/tiers render immediately.
- Back from the inverter step while `med === "sized"` returns to `med = "flow"` summary.
- Verify in browser: medical path → summary → continue → inverter options visible.
