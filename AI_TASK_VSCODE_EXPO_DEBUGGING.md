# AI Task: Fix VS Code launch and debugging for Tamen

## Objective

Make the VS Code run/debug workflow correctly start and debug this Expo
React Native app. Implement the necessary changes; do not stop at recommendations.

## Project facts

- The project uses Expo SDK 58, React Native, and Expo Router.
- `package.json` sets `"main": "expo-router/entry"` and provides
  `"start": "expo start"`.
- `.vscode/launch.json` currently launches `app/_layout.tsx` as a Node program.
  This is an Expo Router screen/layout, not a Node.js application entry point.
- `.vscode/tasks.json` already has a background task named
  `Start Tamen Expo app` that runs `npm run start -- --lan`.

## Instructions

1. Inspect the existing VS Code configuration, package scripts, project
   dependencies, and the debugging options supported by this project's Expo
   SDK and React Native versions.
2. Replace the invalid direct Node launch with a supported VS Code workflow for
   starting the Expo development server and opening/debugging the app.
3. Reuse the existing `Start Tamen Expo app` task where appropriate. Update
   `.vscode/tasks.json` only if needed for a reliable launch/debug workflow.
4. Configure only targets and debugger types that are actually supported by
   the project and available tooling. Do not invent VS Code launch attributes
   or assume a native simulator/device is installed. Preserve Expo Go or other
   existing development workflows.
5. Keep the change limited to VS Code run/debug configuration and directly
   related documentation. Do not modify application features or add
   dependencies unless the supported solution requires them; explain any
   dependency change.
6. Validate the resulting JSON and run the smallest relevant checks. If a
   debugger or device target cannot be exercised in the current environment,
   state precisely what was validated and what remains unverified.

## Acceptance criteria

- VS Code no longer tries to execute `app/_layout.tsx` directly with Node.
- The documented/configured workflow starts the Expo development server using
  the project's existing start script.
- Any launch configuration uses a debugger and settings supported by the
  installed Expo/React Native tooling; unsupported configurations are omitted.
- Existing project scripts and app behavior remain unchanged.
- The final response summarizes changed files, how to start/debug the app, and
  validation results or environment limitations.

---

## سجل التعديلات ومطابقة التصميم (Code Fixes & UI Matching Log)

### 1. إصلاح الأخطاء البرمجية والمنطقية
- **تتبع إتمام الصلوات اليومية (`src/prayer/usePrayerProgress.ts`)**: إضافة Hook لحفظ واسترجاع حالة إتمام الصلوات الخمس يوميًا في `AsyncStorage` (`tamen-prayer-done:<YYYY-MM-DD>`) ومشاركتها بين الرئيسية ومواقيت الصلاة.
- **الأرقام العربية في عدّاد الأذكار (`src/components/CounterButton.tsx` و`app/azkar/[category].tsx`)**: تمرير `countText={formatNumber(count, lang)}` لعرض الأرقام بالعربية (`١٢`) بدل الإنجليزية (`12`) عند اختيار اللغة العربية.
- **تكرار اسم السورة في بطاقة أكمل القراءة (`src/components/ContinueCard.tsx` و`app/(tabs)/index.tsx`)**: إزالة تكرار الاسم العربي في وضع اللغة العربية ودمج رقم الآية بجانب اسم السورة مع شريط التقدم.
- **مفاتيح الترجمة (`src/i18n/ar.json` و`src/i18n/en.json`)**: إضافة مفاتيح `home.afterCountdown` و`home.currentLocation` و`prayer.prayedToday` و`prayer.prayedOf` و`settings.footerBrand` مع الحفاظ على تطابق اللغتين.

### 2. مطابقة الصفحات مع التصميم
- **أيقونات الصلاة والموقع (`src/components/PrayerIcon.tsx`)**: إنشاء مكون موحد لأيقونات الصلوات الست (`fajr`, `sunrise`, `dhuhr`, `asr`, `maghrib`, `isha`) وأيقونات الجرس والدبوس.
- **الرئيسية (`app/(tabs)/index.tsx`)**:
  - وضع زر الإشعارات وشارة `موقعك الحالي` والصلاة القادمة (`الصلاة القادمة العصر` + الوقت + `بعد ...`) داخل الهيدر الأخضر.
  - إضافة البطاقة السفلية المستديرة المحتوية على مبدّل التاريخ الهجري والميلادي + قائمة الصلوات الست مع مربعات الاختيار التفاعلية.
  - تحويل الوصول السريع إلى 4 أزرار أفقية (`القرآن`, `الأذكار`, `التسبيح`, `القبلة`) ثم بطاقة `أكمل القراءة`.
- **مواقيت الصلاة (`app/(tabs)/prayer.tsx` و`src/components/PrayerRow.tsx`)**:
  - إضافة شارة `موقعك الحالي` في الهيدر، وبطاقة `صليت اليوم` (`X من ٥`) ذات الـ 5 أشرطة، وأيقونة كل صلاة داخل صفوف الجدول.
- **قائمة القرآن (`app/(tabs)/quran.tsx`)**:
  - وضع شريط البحث فوق شريط التبويبات الموحّد (`Segmented Control`: السور / الأجزاء / المحفوظات).
  - عرض السور داخل بطاقة موحدة مع شارة المعيّن الذهبي (`◇`) لرقم السورة.
- **قارئ القرآن (`app/quran/[surah].tsx`)**:
  - إصلاح اتجاه سهم الرجوع في RTL وإضافة زر الحفظ الذهبي في الهيدر.
  - عرض الآيات كنص مصحف متصل مع فواصل الآيات `﴿١﴾` وتظليل الآية المحددة، وإضافة شريط حجم الخط (`A — A`) بالأسفل.
- **الأذكار (`app/(tabs)/azkar.tsx`)**:
  - ضبط محاذاة RTL واستخدام عنوان `أذكار الصباح اليوم` / `أذكار المساء اليوم`.
- **التسبيح (`app/tasbih.tsx`)**:
  - عرض الذكر بخط كبير مع زر تبديل الذكر، ومبدّل الهدف (`٣٣ | ٩٩ | حر`)، وحلقة تقدم دائرية SVG، ومفتاح `الاهتزاز`، وزر `إعادة العدّاد`.
- **القبلة (`app/qibla.tsx`)**:
  - تحديث البوصلة بشرطات دائرية خارجية والجهات الأربع (`ش`, `ق`, `ج`, `غ`) ومؤشر ينتهي بأيقونة الكعبة الذهبية، مع بطاقة ثنائية الأعمدة (`الاتجاه` مع الجهة الفرعية + `المسافة إلى مكة`).
- **الإعدادات (`app/(tabs)/settings.tsx`)**:
  - مطابقة التصميم المبسّط: مبدّل اللغة والمظهر بشكل كبسولة، وبطاقة مجمّعة لـ `طريقة الحساب` و`إشعارات الصلاة` و`صوت الأذان` مع نوافذ اختيار منبثقة، ورابط للإعدادات الإضافية، وتذييل `طمن · قرآن وأذكار`.

### 3. ما زال يتطلب استكمال البيانات
- **بيانات القرآن (`npm run validate:quran`)**: ما زالت محجوبة للنشر لأن `src/quran/data/surahs.json` يحتوي سورة واحدة فقط (`status: "TODO(import)"`) و`src/quran/data/surah/1.json` بدون آيات (`verses: []`) و`src/quran/data/juz.json` فارغ `[]`. يلزم استيراد ملفات القرآن من مصدر معتمد.

### 4. إصلاح خطأ Render Error في حساب مواقيت الصلاة
- **المشكلة (`src/prayer/calculation.ts` و`src/prayer/usePrayerTimes.ts`)**: عند استرجاع كاش `PrayerDay` من `AsyncStorage` عبر `PersistQueryClientProvider`، تعود حقول `time` و`sunrise` كنصوص ISO بدل كائنات `Date`، مما يسبب `TypeError: undefined is not a function` عند استدعاء `prayer.time.getTime()`.
- **الحل**: إضافة `toDate()` و`normalizePrayerDay()` في `src/prayer/calculation.ts` واستخدامهما في `getPrayerSelection()` و`usePrayerTimes()` لتحويل أي تاريخ مسترجع إلى كائن `Date` فعلي.

