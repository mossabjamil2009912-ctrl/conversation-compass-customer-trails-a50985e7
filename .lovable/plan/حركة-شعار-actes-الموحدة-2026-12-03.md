# حركة شعار ACTES الموحدة

## الهدف
دمج حركتي «اللمعان الشمسي» و«التنفس» في حركة واحدة تتكرر كل 3 ثوانٍ، وتطبيقها على شعار ACTES في كل الشاشات.

## شكل الحركة
- كل 3 ثوانٍ: يكبر الشعار قليلاً جداً (حوالي 3%) ويزداد سطوعه بلطف، وفي نفس اللحظة يمر شريط ضوء مائل فوقه.
- تستغرق الحركة حوالي ثانية واحدة، ثم يهدأ الشعار ثانيتين.
- الألوان الأصلية للشعار تبقى كما هي.
- لمن فعّل «تقليل الحركة» في هاتفه يبقى الشعار ثابتاً.

## أين تظهر
- شاشة الدخول (وتُحذف أزرار التجربة الأربعة).
- رأس صفحة المستخدم وصفحة المبيعات والدعم والمسؤول.
- صفحة العميل.
- صفحة الكتالوجات.
- بوابة المهندسين (الشعار الأبيض في الأعلى، وشعار المهندس الذي ليس له صورة).
- نافذة المساعد الذكي.
- زر المساعد العائم: يبقى دورانه الحالي وتضاف له اللمعة فقط، دون تغيير ألوانه.
- لا تُطبق على الشعار داخل ملفات PDF وعروض الأسعار المطبوعة.

## Technical details
- Replace the four trial classes in `src/styles.css` with one `.logo-fx` wrapper: `::after` skewed white gradient sweep + `img` scale(1.03)/brightness(1.1) keyframes, both `3s ease-in-out infinite`, active ~0–35% of the cycle; `prefers-reduced-motion` disables.
- Small reusable `AnimatedLogo` component (`src/components/AnimatedLogo.tsx`) taking `src`, `alt`, `className`; swap logo `<img>` usages in `AccessLogin.tsx`, `routes/index.tsx`, `user.tsx`, `customer.tsx`, `catalogs.tsx`, `acts.tsx`, `CatalogAssistant.tsx`.
- `AssistantBubble`: add sweep only, keep `actes-orb-spin`.
- `QuoteBuilder` logo used for PDF/print output left unchanged.
- Remove trial buttons and `fx` state from `AccessLogin.tsx`.
