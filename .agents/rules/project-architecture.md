# معماری پروژه، طرز تفکر مهندسی و راهنمای سبک کدنویسی

این سند مرجع رسمی معماری، فلسفه طراحی و الگوی کدنویسی این مخزن (`ai-native-next.js-kit`) است. هدف این سند فقط فهرست کردن پوشه‌ها نیست؛ بلکه انتقال **طرز تفکر و تصمیم‌های مهندسی صاحب پروژه** است تا هوش مصنوعی هنگام نوشتن کد جدید، قبل از هر خط کد دقیقاً مثل او فکر کند و همان تصمیم‌ها را بگیرد.

---

## ۱. فلسفه و طرز تفکر مهندسی (Engineering Mindset)

اگر می‌خواهید دقیقاً مثل صاحب این پروژه کد بزنید، باید این ۶ اصل فکری را در تمام تصمیم‌های خود لحاظ کنید:

### ۱.۱. محدودیت عمدی به عنوان گارد ریل (Constraints Prevent Chaos)

در این پروژه، آزادی بی‌حد در لایه UI عمداً گرفته شده است تا ناهماهنگی بصری و کدهای سلیقه‌ای تولید نشوند:

- کامپوننت‌های چیدمان و متن (`PageWrapper`, `Container`, `Flex`, `Grid`, `Text`) **عمداً `className` و `style` را از propsهای خود حذف (`Omit`) کرده‌اند**.
- به جای نوشتن `<div className="flex flex-col gap-3 mt-4">` یا `<h1 className="text-2xl font-bold">`, باید فقط از زبان طراحی پروژه (`Flex`, `Grid`, `Container`, `Spacer`, `Text`) استفاده کنید.
- تفکر پشت این کار: اگر ابزار اجازه تخلف ندهد، نه انسان و نه هوش مصنوعی نمی‌توانند چیدمان و توکن‌های پروژه را به هم بریزند. حتی جدا کردن سمانتیک از ظاهر در `Text` (اجبار `render="h1"` هنگام `variant="heading"`) از همین نگاه می‌آید.

### ۱.۲. اعتماد صفر به کلاینت و لایه‌های ظاهری (Defense in Depth)

- در این معماری **هیچ‌وقت به گاردهای سطح بالا به تنهایی اعتماد نمی‌شود**:
  - `proxy.ts` فقط یک فیلتر سریع اولیه بر اساس وجود کوکی است، نه احراز هویت واقعی.
  - `AuthGuard` لایه نمایشی و محافظت در رندر سرور است.
  - **خط دفاعی واقعی و نهایی همیشه `Repository` است.**
- هر متد حساس در Repository طوری نوشته می‌شود که انگار ممکن است از هر جای دیگری صدا زده شود: ابتدا `verifySession()` یا `requireAdmin()` اجرا می‌شود، سپس مالکیت رکورد (`userId === session.user.id || role === "admin"`) چک می‌شود و ورودی پیش از لمس دیتابیس با `v.parse(...)` اعتبارسنجی می‌شود.
- مبلغ و مشخصات محصول در خرید فقط از دیتابیس خوانده می‌شوند؛ کلاینت تنها `productId` را می‌فرستد.

### ۱.۳. قراردادهای پیش‌بینی‌پذیر و ترجمه خطا به جای Crash

- از نظر صاحب این پروژه، اکشن‌های سرور نباید خطای فنی خام به سمت کلاینت پرتاب کنند. تمام Server Functionها یک خروجی واحد و قابل پیش‌بینی (`ServerFunctionResult<T>`) برمی‌گردانند: موفقیت با `data` و پیام، یا شکست با `success: false` و پیام ایمن برای کاربر.
- با این حال، جریان‌های کنترلی داخلی Next.js (`redirect` و خطاهای رندر پویا) نباید در `try/catch` گم شوند؛ به همین دلیل `unstable_rethrow(error)` همیشه خط اول `catch` است.
- خطاهای فنی (Valibot، کد `23505` دیتابیس، خطاهای درگاه پرداخت) در توابع `get*ActionErrorMessage` ترجمه می‌شوند تا کاربر پیام قابل فهم ببیند و توسعه‌دهنده جزئیات واقعی را در لاگ ببیند.

### ۱.۴. سادگی عمل‌گرایانه، بدون Over-Engineering

- کدنویسی در این پروژه **مدرن و تمیز است، اما پیچیده‌سازی بی‌مورد ندارد**:
  - خبری از Redux/Zustand، انتزاعات جنریک پیچیده، یا لایه‌بندی‌های اضافی (مثل CQRS یا UseCaseهای تک‌خطی اضافه) نیست.
  - به جای مدیریت دستی کش و استیت سمت کلاینت، چرخه طبیعی Next.js ترجیح داده می‌شود: Server Component برای خواندن، Server Function برای تغییر، `revalidatePath(...)` در سرور و `router.refresh()` در کلاینت.
  - با فعال بودن `reactCompiler: true`، کد React ساده و خوانا نوشته می‌شود و از `useMemo`/`useCallback`های دستی بی‌دلیل پرهیز می‌شود.
  - در عین حال، جایی که واقعاً اهمیت دارد (مثل جدا کردن سرویس‌های بیرونی `zarinpal` و `sms-ir` پشت Interface و کلاس خطای اختصاصی، یا اسنپ‌شات کردن عنوان و قیمت محصول داخل جدول `order` برای حفظ تاریخچه مالی)، سخت‌گیری مهندسی کامل اعمال می‌شود.

### ۱.۵. آمادگی بومی برای Next.js 16 (Streaming-First & Cache Components)

- صفحات (`app/**/page.tsx`) نباید کل رندر صفحه را منتظر دیتابیس یا سشن نگه دارند. طرز تفکر درست در این مخزن این است:
  - صفحه ساختار ثابت و سبک خود را فوراً می‌سازد.
  - هر بخش وابسته به سشن یا دیتابیس داخل یک کامپوننت مستقل (`*-section.tsx`، `*-summary-card.tsx`، `*-editor.tsx`) قرار می‌گیرد و زیر `<Suspense>` یا `<AuthGuard>` استریم می‌شود.
  - جزئیات ظریفی مثل `await searchParams` در زیرکامپوننت، استفاده از `performance.timeOrigin + performance.now()` در لاگر به جای `Date.now()` برای جلوگیری از خطای sync-IO در Cache Components، و استفاده از `timeZone: "UTC"` در فرمت‌کننده تاریخ جداول برای جلوگیری از خطای Hydration، نشان‌دهنده دقت بالا روی جزئیات اجرای واقعی سرور/کلاینت است.

### ۱.۶. شفافیت عملیاتی و احترام به تجربه کاربر

- **لاگینگ بخشی از منطق کد است، نه کار فرعی:** هر اتفاق در جریان کاربر با `createLogger(feature, user)` ثبت می‌شود تا در لحظه مشخص باشد **کدام بخش**، **برای کدام کاربر** و **با چه متادیتایی** رخ داده است (بدون لو دادن داده‌های حساس).
- **تجربه کاربری بی‌اصطکاک و ایمن:** جزئیاتی مثل ارسال خودکار کد OTP در لحظه کامل شدن ۴ رقم، مسدود کردن تغییر تصادفی وضعیت یا حذف با `ConfirmDialog`، جلوگیری از حذف یا تنزل نقش خود ادمین، و امکان استعلام مجدد پرداخت‌های `pending` (`recheckOrderPayment`) نشان می‌دهد کد همیشه با ذهنیت سناریوهای واقعی کاربر نهایی نوشته می‌شود.

---

## ۲. استک فنی و تنظیمات پایه

- **فریم‌ورک:** Next.js `16.4.6` (App Router) با React `19.3.0` و TypeScript (`strict: true`).
- **قابلیت‌های فعال Next.js (`next.config.ts`):**
  - `cacheComponents: true` و `partialPrefetching: true`
  - `reactCompiler: true`
  - `serverExternalPackages: ["pino"]`
- **دیتابیس و ORM:** PostgreSQL (`pg`) با Drizzle ORM (`1.0.0-rc.6` و `defineRelations`).
- **احراز هویت:** Better Auth (`better-auth/minimal` + پلاگین‌های `phoneNumber` با OTP چهار رقمی `/^09\d{9}$/`, `customSession`, `nextCookies` و در کلاینت `better-auth/react` با `phoneNumberClient`).
- **اعتبارسنجی و فرم:** Valibot (`valibot`) + Formisch (`@formisch/react`).
- **رابط کاربری و استایل:** Tailwind CSS v4 + `@base-ui/react` + کامپوننت‌های shadcn (سبک `base-rhea` و `rtl: true` در `components.json`) + `class-variance-authority` (`cva`) + `cn` + `lucide-react`.
- **لاگینگ:** Pino (`pino`) از طریق `@/services/logging/logging`.
- **ابزارهای کیفیت کد:** ESLint (`eslint-config-next`)، Prettier (`prettier-plugin-tailwindcss`، دابل‌کوتیشن `"singleQuote": false`، سمی‌کالن، `printWidth: 100`، `trailingComma: "all"`) و Husky + `lint-staged` روی pre-commit.
- **مسیرهای کوتاه (Path Alias):** فقط `@/*` معادل ریشه مخزن (طبق `tsconfig.json`).

---

## ۳. ساختار پوشه‌ها و مرزهای معماری

```text
app/            -> فقط Routing، Layoutها، Pageها، API Routeها، Error Boundaryها و globals.css
proxy.ts        -> گارد اولیه لبه برای مسیرهای /user/* و /admin/* بر اساس وجود کوکی سشن
features/       -> ماژول‌های دامین (user, shop, support, admin) با تمام منطق، دیتا، فرم و ویجت‌ها
services/       -> سرویس‌های زیرساختی و بیرونی (db, auth, logging, payment, sms)
shared/         -> ابزارهای مشترک، کامپوننت‌های پایه UI و Viewهای مشترک غیر وابسته به یک فیچر
  ├── lib/      -> types.ts (ServerFunctionResult), utils.ts, constants.ts, config.ts
  ├── ui/       -> کامپوننت‌های UI پایه و Primitiveهای چیدمان/متن
  └── view/     -> ویوهای عمومی مشترک بین routeها (مثل shared/view/header/header.tsx)
```

### قوانین وابستگی بین لایه‌ها (Dependency Rules)

1. **`app/` بسیار نازک (Thin) است:** فایل‌های `page.tsx` و `layout.tsx` هیچ‌گاه مستقیم به `db` یا `services/*` (به جز `createLogger` یا API route احراز هویت) دست نمی‌زنند. آن‌ها فقط چیدمان صفحه، `<AuthGuard>`، `<Suspense>` و ویجت‌ها/فرم‌های `features/` را کنار هم می‌چینند.
2. **`features/` قلب برنامه است:** منطق بیزینس، کوئری‌های Drizzle، اسکیماهای Valibot، Server Functionها، فرم‌ها و ویجت‌های اختصاصی هر دامین داخل پوشه همان فیچر قرار می‌گیرند.
3. **`shared/` به `features/` وابسته نمی‌شود** (به استثنای `shared/view/header/header.tsx` که ویوی ترکیبی سطح اپلیکیشن است؛ اما `shared/ui/` و `shared/lib/` مطلقاً مستقل از `features/` هستند).
4. **`services/` مستقل از `features/` است**؛ به جز `services/db/schema.ts` که جداول فیچرها را برای Drizzle و Better Auth تجمیع و re-export می‌کند.

---

## ۴. آناتومی یک Feature استاندارد و قرارداد نام‌گذاری

هر فیچر در `features/<feature>/` بسته به نیاز شامل فایل‌ها و زیرپوشه‌های زیر با نام‌گذاری دقیق `kebab-case` است:

```text
features/<feature>/
  ├── <feature>.table.ts         # تعریف pgTable، pgEnum و indexهای Drizzle
  ├── <feature>.schemas.ts       # اسکیماهای اعتبارسنجی Valibot (مشترک بین کلاینت و سرور)
  ├── <feature>.types.ts         # تایپ‌های DTO، ورودی‌ها (*Input) و نتایج (*Result)
  ├── <feature>.helpers.ts       # توابع خالص، متادیتای وضعیت‌ها (*_META) و پیام خطای ایمن
  ├── <feature>.repository.ts    # لایه دسترسی به داده، چک احراز هویت/نقش، تراکنش و لاگ
  ├── functions/
  │   └── <feature>.<action>.function.ts   # Server Functions ("use server")
  ├── forms/
  │   └── <name>-form.tsx                  # فرم‌های کلاینت با Formisch + Valibot
  ├── widgets/
  │   └── <name>.tsx                       # ویجت‌های سروری (section/summary/editor) و کلاینتی (table/card/dialog)
  ├── hooks/
  │   └── <feature>.<hookName>.ts          # هوک‌های کلاینتی (مثل user.useSession.ts)
  └── providers/
      └── <name>.tsx                       # گاردها و Providerها (مثل auth-guard.tsx)
```

> **نکته درباره فیچر `admin`:** بخشی که صرفاً نقش هماهنگ‌کننده/پنل مدیریت روی دامین‌های دیگر دارد (مثل `features/admin/`)، جدول و ریپازیتوری جدید نمی‌سازد؛ بلکه با `admin.helpers.ts`، `functions/admin.*.function.ts`، `forms/` و `widgets/` متدهای `admin*` موجود در repositoryهای اصلی (`userRepository`, `shopRepository`, `supportRepository`) را فراخوانی می‌کند.

---

## ۵. قراردادهای لایه سرور، دیتابیس و سرویس‌ها

### ۵.۱. جداول و روابط دیتابیس (`*.table.ts` و `services/db/`)

- شناسه‌های اصلی (`id`) از نوع `text("id").primaryKey()` هستند و هنگام insert با `crypto.randomUUID()` ساخته می‌شوند.
- از `pgEnum` برای فیلدهای وضعیتی/نقش/ارز استفاده می‌شود (`user_role`, `shop_currency`, `payment_status`, `order_status`, `support_ticket_status`).
- هر جدول به طور استاندارد دارای `createdAt` و `updatedAt` (با `.$onUpdate(() => new Date())`) است.
- روی کلیدهای خارجی (`userId`, `productId`) و ستون‌های پرکاربرد در فیلتر (`status`, `isActive`, `createdAt`) حتماً `index(...)` تعریف می‌شود.
- پس از ساخت `features/<feature>/<feature>.table.ts`، حتماً باید در `services/db/schema.ts` ثبت و در `services/db/db.ts` داخل `defineRelations(schema, (r) => ({ ... }))` روابط آن تعریف شود.
- داده‌هایی که نباید با تغییر آینده مرجع تغییر کنند (مثل عنوان، مبلغ و ارز در `order`) هنگام ثبت اسنپ‌شات می‌شوند و کلیدهای خارجی با سیاست دقیق (`set null` برای محصول، `restrict` برای پرداخت، `cascade` برای کاربر) تنظیم می‌شوند.

### ۵.۲. الگوی Repository (`<feature>.repository.ts`)

همه عملیات دیتابیس و منطق بیزینس فقط در Repository انجام می‌شود:

1. ابتدا اینترفیس `export interface I<Feature>Repository` تعریف می‌شود.
2. سپس کلاس `export class <Feature>Repository implements I<Feature>Repository` پیاده‌سازی می‌شود و یک نمونه singleton در انتهای فایل export می‌شود:
   ```ts
   export const <feature>Repository = new <Feature>Repository();
   ```
3. **کنترل دسترسی در ابتدای هر متد:**
   - متدهای کاربر عادی در خط اول `const session = await userRepository.verifySession();` صدا می‌زنند و مالکیت رکورد را (`record.userId !== session.user.id && session.user.role !== "admin"`) چک می‌کنند.
   - متدهای ادمین از متد خصوصی `requireAdminContext()` استفاده می‌کنند که `userRepository.requireAdmin()` را صدا زده و `{ session, log }` برمی‌گرداند.
   - در عملیات‌های حساس ادمین روی کاربران، از حذف یا تنزل نقش خود ادمین جلوگیری می‌شود (`assertCanModifyRole` و چک `parsedId === session.user.id`).
4. **اعتبارسنجی سمت سرور:** ورودی‌ها پیش از هر عملیات دیتابیس با `v.parse(SomeSchema, input)` اعتبارسنجی می‌شوند.
5. **انتخاب ستون‌ها و DTO:** ستون‌های انتخابی در آبجکت ثابت مثل `productSelectColumns` تعریف می‌شوند و خروجی‌ها به تایپ‌های تمیز `*DTO` (مثل `OrderDTO`, `AdminUserDTO`, `SupportTicketDTO`) نگاشت می‌شوند تا ستون‌های داخلی لو نروند.
6. **تراکنش‌ها:** وقتی چند جدول همزمان تغییر می‌کنند (مثل `payment` و `order`)، حتماً از `await db.transaction(async (tx) => { ... })` استفاده شود.
7. **حذف کوئری تکراری در یک درخواست:** برای متدهایی مثل `verifySession` و `getSession` که در یک رندر چندین بار صدا زده می‌شوند، از `cache(async () => ...)` از پکیج `"react"` استفاده می‌شود.

### ۵.۳. الگوی Server Functions (`functions/<feature>.<action>.function.ts`)

تمام Server Functionها باید ساختار زیر را دقیقاً رعایت کنند:

- خط اول فایل: `"use server";`
- خروجی همیشه `Promise<ServerFunctionResult<T>>` (یا `Promise<ServerFunctionResult>`) از `@/shared/lib/types` است:
  ```ts
  { success: true, message: string, data?: T }
  | { success: false, message: string, data?: never }
  ```
- **مدیریت خطا و Redirectهای Next.js:** در بلوک `catch (error)` حتماً `unstable_rethrow(error);` (از `next/navigation`) در اولین خط فراخوانی شود تا خطاهای داخلی Next.js بلعیده نشوند.
- پیام خطای ایمن با تابع کمکی اختصاصی فیچر (`getShopActionErrorMessage`, `getSupportActionErrorMessage`, `getAdminActionErrorMessage`) استخراج می‌شود.
- پس از هر mutation موفق، مسیرهای مرتبط با `revalidatePath(...)` invalidate می‌شوند.

نمونه الگوی استاندارد یک Server Function:

```ts
"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";

import { createLogger } from "@/services/logging/logging";
import { shopRepository } from "../shop.repository";
import { getShopActionErrorMessage } from "../shop.helpers";
import type { ServerFunctionResult } from "@/shared/lib/types";
import type { DirectPurchaseResult } from "../shop.types";

export async function buyProduct(
  productId: string,
): Promise<ServerFunctionResult<DirectPurchaseResult>> {
  const log = createLogger("shop", "user");

  try {
    const result = await shopRepository.createPaymentAndOrder(productId);
    revalidatePath("/user");
    revalidatePath("/user/orders");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");

    log.info("Direct purchase initiated", {
      orderId: result.orderId,
      paymentId: result.paymentId,
    });

    return {
      success: true,
      message: "Redirecting to payment gateway...",
      data: result,
    };
  } catch (error) {
    unstable_rethrow(error);
    const message = getShopActionErrorMessage(error, "Could not start payment");
    log.error("Direct purchase action failed", error, { productId });
    return {
      success: false,
      message,
    };
  }
}
```

### ۵.۴. الگوی سرویس‌های خارجی (`services/`)

هر سرویس یکپارچه‌سازی بیرونی (مثل `zarinpal.ts` و `sms-ir.ts`) باید:

- تایپ‌های ورودی و خروجی صریح export کند و تایپ‌های خام API خارجی (`Raw*Data`) را به صورت private نگه دارد.
- یک کلاس خطای اختصاصی (`class <Service>Error extends Error`) با `statusCode` و کد خطای API داشته باشد.
- یک اینترفیس (`I<Service>Service`) و یک کلاس (`<Service>Service implements I<Service>Service`) تعریف کند.
- یک نمونه singleton بسازد و به هر دو صورت named و default export کند (`export const zarinpalService = new ZarinpalService(); export default zarinpalService;`).
- از `fetch(..., { cache: "no-store" })` استفاده کرده و خطاهای شبکه/API را با `createLogger` لاگ کند.

### ۵.۵. الگوی لاگینگ (`services/logging/logging.ts`)

- از `console.log` / `console.error` در کدهای برنامه استفاده **نکنید**. همیشه از `createLogger(feature, user)` استفاده کنید.
- آرگومان اول نام فیچر یا لایه است (`"app"`, `"auth"`, `"db"`, `"proxy"`, `"user"`, `"shop"`, `"support"`, `"admin"`, `"payment"`, `"sms"`).
- آرگومان دوم هویت کاربر یا زمینه است (`session.user`, `session`, `currentUserId`, `"anonymous"`, `"system"`, `"public"`, یا شماره موبایل در جریان OTP).
- سطوح استفاده:
  - `debug`: ورود/خروج روتین کوئری‌ها و بررسی‌ها.
  - `info`: رخدادهای موفق مهم (لاگین، خرید، ایجاد/ویرایش/حذف، رندر صفحات مدیریتی و کاربری).
  - `warn`: شکست‌های قابل انتظار (عدم موفقیت فرم، خطای اعتبارسنجی، دسترسی غیرمجاز، یافت نشدن رکورد).
  - `error(message, error, meta)`: خطاهای غیرمنتظره و خطاهای سرویس‌های بیرونی.
- هرگز کلیدهای حساس (`code`, `otp`, `password`, `token`, `secret`, `authorization`, `cookie`) را در متن پیام نگذارید؛ در متادیتا فیلدهای با این نام‌ها خودکار `[REDACTED]` می‌شوند.

---

## ۶. قراردادهای رابط کاربری، چیدمان و کامپوننت‌ها

### ۶.۱. قوانین Primitiveهای `shared/ui/`

- **`PageWrapper` (`@/shared/ui/page-wrapper`):** رپر بیرونی هر صفحه. اگر صفحه هدر دارد حتماً `withHeaderHeight` بدهید. فاقد `className` و `style`.
- **`Container` (`@/shared/ui/container`):**
  - `width`: `"auto" | "mobile" | "tablet" | "desktop"` (فرم‌ها و صفحات تک‌ستونه `width="mobile"` و صفحات جدول/داشبورد `width="tablet"` می‌گیرند).
  - `withPadding`: اضافه کردن `px-space-md`.
  - `withSpacing`: `"x" | "y" | false` (مثل `withSpacing="y"`).
  - فاقد `className` و `style`.
- **`Flex` (`@/shared/ui/flex`):** به جای `<div className="flex ...">`:
  - `direction`: `"row" | "col"`، `gap`: `"sm" | "md" | "lg" | "none"`، `wrap`: `"no-wrap" | "wrap"`
  - `alignItems` و `justifyBetween` (در این پروژه `justifyBetween` به `justifyContent` در CSS مپ می‌شود، مثل `justifyBetween="space-between"` یا `justifyBetween="end"`).
  - فاقد `className` و `style`.
- **`Grid` (`@/shared/ui/grid`):** `cols` به صورت عدد یا آبجکت breakpoint (`base`, `mobile`, `sm`, `md`, `tablet`, `lg`, `desktop`) و `gap`. فاقد `className` و `style`.
- **`Text` (`@/shared/ui/text`):** به جای `<p>`, `<h1>`, `<span>` خام:
  - `variant`: `"heading" | "title" | "text" | "sub-text"`.
  - وقتی `variant="heading"` است، **حتماً** باید `render="h1"` (تا `"h6"`) پاس داده شود.
  - برای `variant="text"` یا `"sub-text"` می‌توان `inline` را `true` کرد تا `<span>` رندر شود.
  - فاقد `className` و `style`.
- **`Spacer` (`@/shared/ui/spacer`):** برای فاصله بین بلوک‌ها (مثلاً پیش از فوتر فرم): `size` (`"sm" | "md" | "lg" | "element" | "section"`) و `orientation` (`"x" | "y"`).
- **`LinkButton` (`@/shared/ui/link-button`):** برای هر لینک با ظاهر دکمه (`<LinkButton href="..." variant="outline" size="sm">`).
- **پشتیبانی از RTL و توکن‌های طراحی (`app/globals.css`):**
  - از کلاس‌های منطقی CSS مانند `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `text-end` به جای `ml-*`/`mr-*`/`text-left`/`text-right` استفاده کنید.
  - از توکن‌های `space-sm`, `space-md`, `space-lg`, `element`, `section`, `mobile:`, `tablet:`, `desktop:` و رنگ‌های semantic (`background`, `foreground`, `card`, `primary`, `secondary`, `muted`, `muted-foreground`, `destructive`, `border`, `input`, `ring`) استفاده کنید.

### ۶.۲. الگوی صفحات (Pages)، Suspense و `AuthGuard`

- صفحات (`app/**/page.tsx`) نباید مستقیماً داده واکشی کنند؛ بخش‌های نیازمند دیتابیس یا سشن را در کامپوننت‌های جداگانه (`*-section.tsx`, `*-summary-card.tsx`, `*-editor.tsx`, `shop-catalog.tsx`) قرار داده و در صفحه داخل `<Suspense fallback={...}>` بگذارید.
- برای صفحات یا بخش‌های محافظت‌شده از `AuthGuard` (`@/features/user/providers/auth-guard`) استفاده کنید:
  - با ریدایرکت: `<AuthGuard redirect="/" allowedRoles={["admin"]}>{(session) => ...}</AuthGuard>`
  - بدون ریدایرکت (مثل `Header` یا صفحه callback): با `fallback` و `suspenseFallback`.
- در صفحاتی که `searchParams: Promise<...>` دارند، `await searchParams` باید داخل یک کامپوننت `async` داخلی زیر `<AuthGuard>` / `<Suspense>` انجام شود (مثل `AdminNewUserContent`, `AdminNewProductContent`, `ShopCallbackContent`).

### ۶.۳. الگوی فرم‌ها (`forms/*-form.tsx`)

هر فرم یک Client Component (`"use client"`) با این ساختار یکدست است:

1. در فرم‌های دوحالته Create/Edit: دریافت `mode: "create" | "edit"`, `initial*?: *DTO`, `currentUserId: string` (و در دیالوگ‌ها `onSuccess`, `onCancel`).
2. در کامپوننت والد (مثل `UserEditor`, `AdminProductEditor`, `AdminSupportTable`) حتماً `key={entity.id}` (و برای ایجاد `key="new"`) روی فرم پاس داده شود تا با تغییر آیتم، state فرم ریست شود.
3. تعریف فرم با `useForm({ schema: ...Schema, initialInput: { ... } })` از `@formisch/react`.
4. مدیریت state ارسال با `const [loading, setLoading] = useState(false);` همراه با `try / catch / finally { setLoading(false); }`.
5. در `handleSubmit: SubmitHandler<typeof SomeSchema>`:
   - ساخت لاگر: `const log = createLogger("<feature>", currentUserId);`
   - فراخوانی Server Function
   - اگر `!result.success`: `log.warn(...)` + `toast.add({ title: "...", description: result.message, type: "error" })` + `return;`
   - در موفقیت: `log.info(...)` + `toast.add({ title: "...", description: result.message, type: "success" })` + هدایت (`router.push(...)` یا `onSuccess?.()`) + `router.refresh()`.
6. رندر فیلدها با الگوی `<Form of={form} onSubmit={handleSubmit}>` و `<FormischField of={form} path={["fieldName"]}>`:
   - رپر `<Field data-invalid={field.errors !== null}>` از `@/shared/ui/field` و `<FieldLabel htmlFor="...">`
   - کنترل ورودی با `aria-invalid={field.errors !== null}` و `disabled={loading}`
   - برای `Select` از Base UI حتماً `items={MAP_OBJECT}` و کنترل مقدار مجاز در `onValueChange` داده شود.
   - برای `Textarea` و `Input`های عددی، `value={field.input ?? ...}`، `onChange`، `onBlur={field.props.onBlur}` و `name={field.props.name}` به صورت صریح متصل شوند.
   - نمایش خطا با `{field.errors && <FieldError errors={field.errors.map((message) => ({ message }))} />}`.
   - قرار دادن `<Spacer />` پیش از اکشن‌های پایین فرم.

### ۶.۴. الگوی جداول، دیالوگ‌ها و نمایش وضعیت (`widgets/*`)

- **الگوی Section + Table:** یک Server Component به نام `*-section.tsx` Server Function را صدا می‌زند، خطا را هندل می‌کند و داده را به Client Component جدول (`*-table.tsx`) پاس می‌دهد.
- **ساختار جدول (`*-table.tsx`):**
  - هدر بالای جدول شامل `<Flex alignItems="center" justifyBetween="space-between" wrap="wrap">` با عنوان + شمارنده (`sub-text`) و دکمه اقدام اصلی (`LinkButton`).
  - جدول داخل `<Card className="w-full py-0">`.
  - برای تاریخ‌ها یک `DATE_FORMATTER` در سطح ماژول با `timeZone: "UTC"` تعریف می‌شود تا خطای Hydration رخ ندهد.
  - ستون عملیات با `className="text-end"` و محتوای داخل `<Flex justifyBetween="end" alignItems="center" gap="sm">`.
- **تایید عملیات حساس:** برای حذف یا تغییر وضعیت/نقش از `ConfirmDialog` (`@/features/admin/widgets/confirm-dialog`) همراه با state موقت (`userToDelete`, `pendingRoleChange`, `pendingStatusChange`) استفاده کنید.
- **نشانگر وضعیت (`StatusBadge` / `SupportStatusBadge`):** رنگ و لیبل وضعیت‌ها به صورت متمرکز در `*.helpers.ts` به شکل map (`ORDER_STATUS_META`, `PAYMENT_STATUS_META`, `SUPPORT_TICKET_STATUS_META`) تعریف شده و در ویجت Badge مصرف می‌شوند.

---

## ۷. قواعد سبک کدنویسی و چک‌لیست هوش مصنوعی

### سبک نگارش و Export

- **کامپوننت‌های React** (صفحات، فرم‌ها، ویجت‌ها و کامپوننت‌های سفارشی `shared/ui/` مثل `Flex`, `Grid`, `Container`, `Text`, `PageWrapper`, `Spacer`, `LinkButton`): به شکل `function ComponentName(...) { ... }` نوشته شده و در انتها `export default ComponentName;` دارند.
- **کامپوننت‌های چندتکه Base UI / shadcn** (`button.tsx`, `card.tsx`, `dialog.tsx`, `field.tsx`, `table.tsx`, `select.tsx`, `toast.tsx`): از named export در انتهای فایل استفاده می‌کنند.
- **فایل‌های منطقی (`functions`, `repository`, `schemas`, `types`, `helpers`):** از named export استفاده می‌کنند (`services/*` هم named و هم default export دارند).
- **مرتب‌سازی ایمپورت‌ها:** ابتدا ایمپورت‌های پکیج‌های npm (با فاصله یک خط خالی)، سپس ایمپورت‌های داخلی پروژه و نسبی (`@/` و `./` و `../`).
- **کامنت‌گذاری:** تنها برای توضیح «چرایی» تصمیم‌های غیربدیهی (مثل دلیل استفاده از `performance.now()` به جای `Date.now()` در لاگر، یا fallback سندباکس در `recheckOrderPayment`) کامنت کوتاه انگلیسی بنویسید؛ از کامنت‌های توضیح واضحات پرهیز کنید.
- **پرهیز از تکرار منطق:** به جای کپی کردن منطق خطا، استایل وضعیت یا فرمت قیمت، از helperهای فیچر استفاده کنید.

### چک‌لیست قبل از اتمام کار روی یک فیچر یا تسک جدید

- [ ] آیا طرز تفکر محدودسازی UI رعایت شده و به جای `div` و `className`های پراکنده از `PageWrapper`, `Container`, `Flex`, `Grid`, `Spacer`, `Text`, `LinkButton` و کلاس‌های منطقی RTL (`ps-`, `pe-`, `ms-`, `text-end`) استفاده شده است؟
- [ ] آیا تمام امنیت و اعتبارسنجی (چک سشن، نقش، مالکیت، `v.parse`) داخل `repository` نیز انجام شده و خروجی‌ها به `*DTO` نگاشت شده‌اند؟
- [ ] آیا جداول جدید در `services/db/schema.ts` export و در `services/db/db.ts` روابط آن‌ها تعریف شده است؟
- [ ] آیا تمام Server Functionها با `"use server"` نوشته شده، `ServerFunctionResult<T>` برمی‌گردانند، `unstable_rethrow(error)` دارند و پس از تغییرات `revalidatePath` را صدا می‌زنند؟
- [ ] آیا صفحات `app/` نازک مانده‌اند و بخش‌های داینامیک/سشن‌محور داخل `<Suspense>` و `<AuthGuard>` قرار گرفته‌اند؟
- [ ] آیا لاگینگ با `createLogger(feature, user)` در تمام مسیرهای موفقیت، هشدار و خطا انجام شده و از `console.*` پرهیز شده است؟
- [ ] آیا کد بدون انتزاع اضافی و مطابق با Prettier (`pnpm format`) و ESLint (`pnpm lint`) است؟
