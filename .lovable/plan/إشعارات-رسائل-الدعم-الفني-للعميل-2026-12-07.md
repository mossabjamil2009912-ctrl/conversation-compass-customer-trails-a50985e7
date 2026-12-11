# إشعارات رسائل الدعم الفني للعميل

## الهدف
عندما يرد فريق الدعم على العميل وهو ليس داخل نافذة محادثة الدعم:
1. **داخل التطبيق** (التطبيق مفتوح): يظهر تنبيه منبثق في أعلى الشاشة مع صوت خفيف، وشارة بعدد الرسائل الجديدة على زر الدعم الفني. الضغط على التنبيه يفتح المحادثة مباشرة.
2. **على الهاتف** (التطبيق مغلق أو في الخلفية): يصل إشعار على شاشة الهاتف بعنوان «رد من الدعم الفني» ونص الرسالة، والضغط عليه يفتح تطبيق العميل على المحادثة.

## تجربة العميل
- عند أول دخول للمحادثة يظهر زر «تفعيل الإشعارات»؛ يضغطه العميل فيطلب الهاتف الإذن.
- إن رفض أو كان المتصفح لا يدعم الإشعارات، تبقى التنبيهات داخل التطبيق تعمل.
- على الآيفون: الإشعارات تعمل فقط بعد تثبيت تطبيق العميل على الشاشة الرئيسية (قيد من آبل)، وسنعرض هذه الملاحظة للعميل.
- لا يصل تنبيه إذا كان العميل يشاهد المحادثة نفسها في تلك اللحظة.

## ما يلزم منك
ربط خدمة إشعارات Firebase (مجانية) بحساب Google: ستظهر بطاقة ربط أثناء التنفيذ مع خيار «Include web push».

## Technical details
- Connect `firebase_messaging` connector (with web push) → VITE public vars + server `FIREBASE_MESSAGING_API_KEY`.
- New table `customer_push_tokens (id, phone, token unique, created_at)`, RLS on, no client policies (server-only via supabaseAdmin).
- `customer-support.functions.ts`: `supportRegisterPush({token})` stores token for the session phone; `supportUnread({since})` returns count of agent messages after last-seen timestamp.
- `crm.functions.ts › sendMessage`: when `replyChannel(c) === "app"`, after inserting the message, send FCM to all tokens for `c.phone` via gateway `v1/projects/_/messages:send` (data.path=`/customer?support=1`); delete tokens returning UNREGISTERED/INVALID_ARGUMENT; failures logged, never block the reply.
- `public/firebase-messaging-sw.js` (messaging worker only, scope separate from app shell), registration skipped in iframe/preview.
- In-app: lightweight poll (every ~10s, only outside the chat) in `CustomerExperience` comparing latest agent message with a "last seen" marker kept in memory/session; toast + sound + badge; foreground `onMessage` also triggers the toast. Opening chat clears the badge.
- Back-layer rules unchanged; toast is not a dismissible layer.
- Test: unit test for "should notify" rule (agent message, customer not in chat → notify; in chat → no).

---

# تسجيل الاسم والرقم في الدعم الفني (إضافة)

## السلوك المطلوب
- أول مرة يفتح العميل الدعم الفني من هاتفه: يكتب **الاسم** و**رقم الجوال** (الاثنان إلزاميان).
- الرقم: **9 أرقام بالضبط**، ويبدأ بـ 77 أو 78 أو 71 أو 70 أو 73، وإلا تظهر رسالة: «رقم غير صحيح: 9 أرقام تبدأ بـ 77 أو 78 أو 71 أو 70 أو 73».
- خانات الاسم والرقم تظهر **أول مرة فقط**؛ في كل مرة بعدها يفتح الدعم الفني مباشرة على المحادثة دون أي خانات.
- بعد التسجيل يُقفل الاسم والرقم على هذا الهاتف: لا تظهر خانات التعديل، ويظهر فقط اسمه ورقمه أعلى المحادثة. لا يوجد زر تعديل ولا طلب تعديل.
- حتى لو حاول إرسال اسم أو رقم آخر من نفس الهاتف، يرفضه النظام ويبقي البيانات المسجلة.
- فريق الدعم في CRM يبقى قادراً على تعديل اسم العميل كالمعتاد.

## Technical details
- Rule `isValidSupportPhone`: `/^(77|78|71|70|73)\d{7}$/` after stripping an optional 967/00967 prefix, in `src/lib/support-phone.ts`; used client-side and in `supportStart`. Unit tests: each prefix accepted, 8/10 digits rejected, other prefixes rejected.
- Device lock: on first open the app creates a random device id kept in localStorage and IndexedDB; server table `support_devices (device_id text pk, phone, name, created_at)` with grants to service_role only, RLS on, no client policies.
- `supportStart({deviceId, name, phone})`: if the device id is registered, ignore the input and restore the stored phone/name into the session; otherwise validate and insert. `supportSend` ignores any `name` input once registered.
- Limitation to state to the owner: clearing the browser data or reinstalling the app gives a new device id, since a web app cannot read a true hardware id.
