# زر «المساعد الذكي والدعم الفني» في رابط خدمة العملاء

## ما سيراه العميل
1. شاشة جديدة قبل شاشة الأنظمة داخل رابط خدمة العملاء، فيها بطاقتان كبيرتان أنيقتان بأيقونات:
   - «اختر نوع النظام» ← تفتح شاشة الأنظمة الحالية كما هي (مع رجوع للشاشة الجديدة).
   - «المساعد الذكي والدعم الفني».
2. عند الضغط على «المساعد الذكي والدعم الفني» يظهر خياران:
   - الدعم الفني
   - المساعد الذكي
3. **الدعم الفني**: تفتح نافذة محادثة بشكل الجوال، بنفس شكل نافذة المحادثات في الـCRM (فقاعات، وقت الرسالة، خانة كتابة وزر إرسال، وإرفاق صورة/ملف).
   - أي رسالة يرسلها العميل تصل فورا إلى قسم «الدعم الفني» في تطبيقنا كمحادثة لهذا العميل (باسمه ورقمه).
   - رد الفريق من الـCRM يظهر للعميل في نفس النافذة مباشرة دون تحديث.
   - زر X صغير يغلقها ويعود للخيارين، وزر الرجوع في الجوال يفعل نفس الشيء.
4. **المساعد الذكي**: يفتح المساعد الحالي مباشرة (نفس المساعد الموجود في الزاوية). وعند إغلاقه يعود الزر الدائري إلى مكانه الحالي في الزاوية كما هو.

## الخطوات
1. إضافة الشاشة الأولى الجديدة (اختر نوع النظام / المساعد الذكي والدعم الفني) في رابط خدمة العملاء فقط.
2. إضافة نافذة الاختيار (الدعم الفني / المساعد الذكي) مع دعم زر الرجوع.
3. جعل المساعد الذكي قابلا للفتح من هذا الزر وليس فقط من الزر الدائري.
4. بناء نافذة محادثة الدعم بشكل الجوال للعميل.
5. ربطها بمحادثات الـCRM: رسائل العميل تُحفظ كمحادثة دعم فني، وتظهر في قسم الدعم الفني، وردود الفريق تعود للعميل في التطبيق.
6. تحديث فوري للرسائل في الاتجاهين، ثم تجربة كاملة على مقاس الجوال: إرسال من العميل، ظهورها في الـCRM، الرد، ظهوره عند العميل.

## Technical details
- `QuoteBuilder.tsx`: add a start screen before `SYS_PICK` (`/customer` only) with two cards; the support card opens a picker layer, the systems card shows the existing picker; both registered with `useBackLayer`.
- `CatalogAssistant`/`AssistantBubble`: expose an `openAssistant()` event (small shared store) so the picker can open the same instance; close restores the corner launcher.
- New `CustomerSupportChat.tsx`: reuses the CRM message bubble rendering; reads/writes via new server functions in `customer-link.functions.ts` guarded by the existing customer quote session (customer identified by session phone → `customers` row, created if missing).
- Messages stored in existing `messages` table with `direction:'customer'`, plus a channel marker (`channel='app'` column, migration) and an open support ticket so the conversation lands in the الدعم الفني tab.
- CRM reply path (`crm.functions.ts` send): when the customer's latest channel is `app`, skip WhatsApp sending and only store the reply; the app chat picks it up via realtime (`messages` doorbell scoped per customer) with a polling fallback for embedded browsers.
- Tests for the "reply routing by channel" rule.
