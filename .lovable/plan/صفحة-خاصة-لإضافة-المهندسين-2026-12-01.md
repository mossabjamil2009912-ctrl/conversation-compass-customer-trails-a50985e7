# صفحة خاصة لإضافة المهندسين

## الفكرة
رابط ثابت (مثلاً `/acts/add`) يفتح صفحة بسيطة. عند فتحها يُطلب "رمز إضافة المهندسين"، وهو رمز منفصل عن كلمة مرور لوحة التحكم. من يملك الرمز يستطيع إضافة المهندسين وتعديل ما أضافه، ولا يرى شيئاً آخر من الـ CRM.

## نموذج الإضافة (خطوة واحدة، مناسب للجوال)
كل الحقول اختيارية، ولا تظهر كلمة "اختياري" ولا علامات إلزام. يكفي ملء أي حقل واحد للحفظ.

1. **الصورة**: زر لالتقاط صورة أو اختيارها من الهاتف، مع معاينة وقص مربع تلقائي وتصغير الحجم قبل الرفع.
2. **الاسم ورقم الهاتف** (واتساب)، ويُنبَّه فقط إذا كُتب رقم بشكل غير صحيح.
3. **الموقع**: قائمة المحافظات اليمنية الـ22 الحالية، وخانة للمدينة، وزر "+ موقع آخر" لكتابة موقع غير موجود في القائمة. ويمكن اختيار أكثر من موقع يعمل فيه المهندس.
4. **الخدمات**: أزرار اختيار مقسّمة إلى مجموعات، مع زر "+ خدمة أخرى":
   - **التركيب**: تركيب منظومات High Voltage، تركيب منظومات Low Voltage، تركيب منظومات منزلية، تركيب منظومات تجارية وصناعية، تركيب منظومات ضخ المياه بالطاقة الشمسية، التأريض والحماية من الصواعق.
   - **البرمجة والتحديث**: برمجة الانفرترات، تحديث الكنترولات، تحديث سوفتوير البطاريات، برمجة أنظمة التحكم.
   - **دعم العلامات التجارية**: دعم Pylontech، دعم Hithium، دعم Li Power، دعم Deye، دعم Solis، دعم Growatt، دعم Huawei.
   - **الصيانة**: صيانة الانفرترات، صيانة البطاريات، صيانة الألواح وتنظيفها، فحص الأعطال وتشخيصها، صيانة دورية.
   - **الربط والاتصالات**: ربط البطاريات بالانفرتر (CAN/RS485)، ربط الانفرترات على التوازي، ربط المنظومة بالشبكة العامة أو المولّد، المراقبة عن بُعد (Wi-Fi/تطبيقات).
   - **الدراسات والإشراف**: قياس الأحمال، التصميم والحسابات الهندسية، تقارير PVsyst، المخططات الكهربائية (SLD)، الاستشارات الهندسية، الإشراف الهندسي.
   - تبقى خدمات المهندسين الحاليين كما هي، وتُعرض في صفحة ACTES وفلاترها بالقائمة الجديدة.
5. **التخصص**: كل التخصصات الموجودة (كهربائية، ميكانيكية، اتصالات وشبكات، تكنولوجيا المعلومات، طاقة متجددة، تحكم وأتمتة، إلكترونيات، صناعية، ميكاترونكس) **مع إضافة هندسة مدنية**، وزر "+ تخصص آخر". وتُضاف سنوات الخبرة هنا أيضاً.
   - أي خيار جديد يُكتب يُحفظ ويظهر تلقائياً في القائمة للمرة القادمة، وفي فلاتر صفحة ACTES.
6. **المشاريع السابقة**: إضافة مشروع بعنوان ووصف قصير وحتى 6 صور، ويمكن إضافة أكثر من مشروع.
7. **إضافات مفيدة**: نبذة قصيرة، المهارات والأدوات كوسوم سريعة، والبريد.

- يظهر شريط تقدّم بسيط، ويُحفظ المسودّة على الجهاز حتى لا تضيع إذا أُغلقت الصفحة.
- بعد الحفظ تظهر رسالة نجاح وزر "إضافة مهندس آخر".
- المهندس المضاف يدخل بحالة "بانتظار المراجعة" ويظهر في تبويب ACTES بلوحة التحكم، فتعتمده أنت بضغطة.
- أسفل النموذج قائمة "المهندسون الذين أضفتهم" مع إمكانية التعديل.

## في لوحة التحكم
في تبويب ACTES: زر "نسخ رابط إضافة المهندسين" لمشاركته بسهولة.

## Technical details
- New secret `ENGINEER_ADDER_CODE` requested via add_secret, checked server-side only, separate from `DASHBOARD_PASSWORD`.
- New route `src/routes/acts.add.tsx`; new server functions in `src/lib/acts-adder.functions.ts`: `adderCheck`, `adderSaveEngineer` (insert/update with status forced to `pending`, kind `engineer`), `adderListMine` (rows tagged by an `added_by` = 'adder' marker), reusing `actsUpload` for images.
- Migration: add nullable `added_via text` column to `acts_engineers` to mark rows created through the link.
- Image resize/crop client-side via canvas before upload; draft kept in localStorage (client-only).
- Replace `SERVICES`/`REG_SERVICES` in `src/lib/acts-data.ts` with a grouped `SERVICE_GROUPS` list (flattened for filters); existing engineers' saved service strings are kept unchanged and still display.
- Add "هندسة مدنية" to `SPECIALTIES` in `src/lib/acts-data.ts` (also appears in public registration and filters).
- Custom options: new table `acts_options (kind text, value text, primary key(kind,value))`, server-only (service_role grant, RLS no policies); `adderListOptions` merges built-in lists with saved ones; saving an engineer upserts any new values. Extra locations go in a new nullable `extra_locations text[]` column on `acts_engineers`.
- Adder input schema: every field optional/nullable; reject only a completely empty form. Since `name`, `phone` and `specialty` are NOT NULL in `acts_engineers`, the server fills empty values with '' (name falls back to "مهندس بدون اسم" for display).
- Reuse the existing zod length limits from `actsRegister`; dismissible layers use `useBackLayer`.
