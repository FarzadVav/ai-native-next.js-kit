import "dotenv/config";
import { sql } from "drizzle-orm";

import { db } from "./db";
import {
  account,
  article,
  order,
  payment,
  product,
  review,
  session,
  siteFaq,
  siteFeature,
  supportTicket,
  supportTicketMessage,
  user,
  verification,
} from "./schema";
import { createLogger } from "../logging/logging";

const DEFAULT_ADMIN_ID = "user-admin-farzad";
const DEFAULT_ADMIN_PHONE = "09389461065";
const DEFAULT_ADMIN_NAME = "فرزاد وحدتی نژاد";
const DEFAULT_ADMIN_FIRST_NAME = "فرزاد";
const DEFAULT_ADMIN_LAST_NAME = "وحدتی نژاد";

const USD_RATE_IRT = 92_500;
const UNIT_PRICE_IRT = 1_480;

const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;

function daysAgo(days: number): Date {
  return new Date(Date.now() - days * DAY_MS);
}

function hoursAgo(hours: number): Date {
  return new Date(Date.now() - hours * HOUR_MS);
}

function daysFromNow(days: number): Date {
  return new Date(Date.now() + days * DAY_MS);
}

const SEED_USERS: (typeof user.$inferInsert)[] = [
  {
    id: DEFAULT_ADMIN_ID,
    name: DEFAULT_ADMIN_NAME,
    email: `${DEFAULT_ADMIN_PHONE}@users.example.com`,
    emailVerified: false,
    phoneNumber: DEFAULT_ADMIN_PHONE,
    phoneNumberVerified: true,
    firstName: DEFAULT_ADMIN_FIRST_NAME,
    lastName: DEFAULT_ADMIN_LAST_NAME,
    nationalCode: null,
    isBlocked: false,
    role: "admin",
    createdAt: daysAgo(60),
    updatedAt: daysAgo(1),
  },
  {
    id: "user-ali-rezaei",
    name: "علی رضایی",
    email: "09121112233@users.example.com",
    emailVerified: false,
    phoneNumber: "09121112233",
    phoneNumberVerified: true,
    firstName: "علی",
    lastName: "رضایی",
    nationalCode: "0012345679",
    isBlocked: false,
    role: "user",
    createdAt: daysAgo(45),
    updatedAt: daysAgo(3),
  },
  {
    id: "user-sara-mohammadi",
    name: "سارا محمدی",
    email: "09122223344@users.example.com",
    emailVerified: false,
    phoneNumber: "09122223344",
    phoneNumberVerified: true,
    firstName: "سارا",
    lastName: "محمدی",
    nationalCode: "0060495812",
    isBlocked: false,
    role: "user",
    createdAt: daysAgo(38),
    updatedAt: daysAgo(4),
  },
  {
    id: "user-mehdi-karimi",
    name: "مهدی کریمی",
    email: "09123334455@users.example.com",
    emailVerified: false,
    phoneNumber: "09123334455",
    phoneNumberVerified: true,
    firstName: "مهدی",
    lastName: "کریمی",
    nationalCode: null,
    isBlocked: false,
    role: "user",
    createdAt: daysAgo(25),
    updatedAt: daysAgo(1),
  },
  {
    id: "user-negar-ahmadi",
    name: "نگار احمدی",
    email: "09124445566@users.example.com",
    emailVerified: false,
    phoneNumber: "09124445566",
    phoneNumberVerified: true,
    firstName: "نگار",
    lastName: "احمدی",
    nationalCode: null,
    isBlocked: false,
    role: "user",
    createdAt: daysAgo(18),
    updatedAt: daysAgo(2),
  },
  {
    id: "user-reza-hosseini",
    name: "رضا حسینی",
    email: "09125556677@users.example.com",
    emailVerified: false,
    phoneNumber: "09125556677",
    phoneNumberVerified: true,
    firstName: "رضا",
    lastName: "حسینی",
    nationalCode: "0079123457",
    isBlocked: false,
    role: "user",
    createdAt: daysAgo(14),
    updatedAt: daysAgo(1),
  },
  {
    id: "user-amir-naderi",
    name: "امیر نادری",
    email: "09126667788@users.example.com",
    emailVerified: false,
    phoneNumber: "09126667788",
    phoneNumberVerified: true,
    firstName: "امیر",
    lastName: "نادری",
    nationalCode: null,
    isBlocked: true,
    role: "user",
    createdAt: daysAgo(10),
    updatedAt: daysAgo(2),
  },
];

const SEED_SESSIONS: (typeof session.$inferInsert)[] = [
  {
    id: "seed-session-ali",
    token: "seed-token-ali-rezaei-0001",
    userId: "user-ali-rezaei",
    expiresAt: daysFromNow(7),
    ipAddress: "127.0.0.1",
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0.0.0",
    createdAt: hoursAgo(6),
    updatedAt: hoursAgo(6),
  },
  {
    id: "seed-session-sara",
    token: "seed-token-sara-mohammadi-0002",
    userId: "user-sara-mohammadi",
    expiresAt: daysFromNow(7),
    ipAddress: "127.0.0.1",
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/605.1.15",
    createdAt: hoursAgo(12),
    updatedAt: hoursAgo(12),
  },
];

const SEED_ACCOUNTS: (typeof account.$inferInsert)[] = [
  {
    id: "seed-account-ali",
    accountId: "09121112233",
    providerId: "phone-number",
    userId: "user-ali-rezaei",
    createdAt: daysAgo(45),
    updatedAt: daysAgo(45),
  },
  {
    id: "seed-account-sara",
    accountId: "09122223344",
    providerId: "phone-number",
    userId: "user-sara-mohammadi",
    createdAt: daysAgo(38),
    updatedAt: daysAgo(38),
  },
];

const SEED_VERIFICATIONS: (typeof verification.$inferInsert)[] = [
  {
    id: "seed-verification-1",
    identifier: "09121112233",
    value: "0000:0",
    expiresAt: hoursAgo(2),
    createdAt: hoursAgo(3),
    updatedAt: hoursAgo(3),
  },
  {
    id: "seed-verification-2",
    identifier: "09122223344",
    value: "0000:0",
    expiresAt: hoursAgo(1),
    createdAt: hoursAgo(2),
    updatedAt: hoursAgo(2),
  },
];

const SEED_PRODUCTS: (typeof product.$inferInsert)[] = [
  {
    id: "prod-stars-50",
    title: "بسته ۵۰ استارز تلگرام",
    description: "مناسب برای شروع و ارسال هدیه‌های کوچک داخل تلگرام.",
    price: 50 * UNIT_PRICE_IRT,
    currency: "IRT",
    isActive: true,
    createdAt: daysAgo(50),
    updatedAt: daysAgo(10),
  },
  {
    id: "prod-stars-250",
    title: "بسته ۲۵۰ استارز تلگرام",
    description: "بسته پرطرفدار برای استفاده از مینی‌اپ‌ها و حمایت از کانال‌ها.",
    price: 250 * UNIT_PRICE_IRT,
    currency: "IRT",
    isActive: true,
    createdAt: daysAgo(50),
    updatedAt: daysAgo(10),
  },
  {
    id: "prod-stars-1000",
    title: "بسته ۱۰۰۰ استارز تلگرام",
    description: "مناسب خرید اشتراک‌ها و خدمات دیجیتال پرتکرار در تلگرام.",
    price: 1000 * UNIT_PRICE_IRT,
    currency: "IRT",
    isActive: true,
    createdAt: daysAgo(50),
    updatedAt: daysAgo(10),
  },
  {
    id: "prod-stars-5000",
    title: "بسته ۵۰۰۰ استارز تلگرام",
    description: "بسته سازمانی برای مدیران کانال و خریداران عمده (نیازمند احراز هویت).",
    price: 5000 * UNIT_PRICE_IRT,
    currency: "IRT",
    isActive: false,
    createdAt: daysAgo(50),
    updatedAt: daysAgo(5),
  },
];

const SEED_PAYMENTS: (typeof payment.$inferInsert)[] = [
  {
    id: "pay-ali-finished",
    userId: "user-ali-rezaei",
    productId: "prod-stars-1000",
    amount: 3500 * UNIT_PRICE_IRT,
    currency: "IRT",
    status: "paid",
    authority: "S00000000000000000000000000000010001",
    paymentUrl: "https://sandbox.zarinpal.com/pg/StartPay/S00000000000000000000000000000010001",
    refId: "4589123001",
    cardPan: "603799******1234",
    cardHash: "seed-card-hash-ali-1",
    fee: 5000,
    feeType: "Merchant",
    gatewayMessage: "Paid",
    verifiedAt: daysAgo(12),
    createdAt: daysAgo(12),
    updatedAt: daysAgo(12),
  },
  {
    id: "pay-sara-finished",
    userId: "user-sara-mohammadi",
    productId: "prod-stars-250",
    amount: 500 * UNIT_PRICE_IRT,
    currency: "IRT",
    status: "paid",
    authority: "S00000000000000000000000000000010002",
    paymentUrl: "https://sandbox.zarinpal.com/pg/StartPay/S00000000000000000000000000000010002",
    refId: "4589123002",
    cardPan: "621986******5678",
    cardHash: "seed-card-hash-sara-1",
    fee: 4000,
    feeType: "Merchant",
    gatewayMessage: "Paid",
    verifiedAt: daysAgo(8),
    createdAt: daysAgo(8),
    updatedAt: daysAgo(8),
  },
  {
    id: "pay-mehdi-queued",
    userId: "user-mehdi-karimi",
    productId: "prod-stars-250",
    amount: 250 * UNIT_PRICE_IRT,
    currency: "IRT",
    status: "paid",
    authority: "S00000000000000000000000000000010003",
    paymentUrl: "https://sandbox.zarinpal.com/pg/StartPay/S00000000000000000000000000000010003",
    refId: "4589123003",
    cardPan: "610433******4321",
    cardHash: "seed-card-hash-mehdi-1",
    fee: 3000,
    feeType: "Merchant",
    gatewayMessage: "Paid",
    verifiedAt: hoursAgo(10),
    createdAt: hoursAgo(10),
    updatedAt: hoursAgo(10),
  },
  {
    id: "pay-reza-processing",
    userId: "user-reza-hosseini",
    productId: "prod-stars-1000",
    amount: 1000 * UNIT_PRICE_IRT,
    currency: "IRT",
    status: "paid",
    authority: "S00000000000000000000000000000010004",
    paymentUrl: "https://sandbox.zarinpal.com/pg/StartPay/S00000000000000000000000000000010004",
    refId: "4589123004",
    cardPan: "502229******8765",
    cardHash: "seed-card-hash-reza-1",
    fee: 4500,
    feeType: "Merchant",
    gatewayMessage: "Paid",
    verifiedAt: hoursAgo(5),
    createdAt: hoursAgo(5),
    updatedAt: hoursAgo(4),
  },
  {
    id: "pay-negar-failed",
    userId: "user-negar-ahmadi",
    productId: "prod-stars-50",
    amount: 100 * UNIT_PRICE_IRT,
    currency: "IRT",
    status: "failed",
    authority: "S00000000000000000000000000000010005",
    paymentUrl: "https://sandbox.zarinpal.com/pg/StartPay/S00000000000000000000000000000010005",
    refId: null,
    cardPan: null,
    cardHash: null,
    fee: null,
    feeType: null,
    gatewayMessage: "تراکنش توسط کاربر لغو شد یا ناموفق بود.",
    verifiedAt: null,
    createdAt: daysAgo(5),
    updatedAt: daysAgo(5),
  },
  {
    id: "pay-amir-cancelled",
    userId: "user-amir-naderi",
    productId: "prod-stars-50",
    amount: 150 * UNIT_PRICE_IRT,
    currency: "IRT",
    status: "cancelled",
    authority: "S00000000000000000000000000000010006",
    paymentUrl: "https://sandbox.zarinpal.com/pg/StartPay/S00000000000000000000000000000010006",
    refId: null,
    cardPan: null,
    cardHash: null,
    fee: null,
    feeType: null,
    gatewayMessage: "پرداخت لغو شد.",
    verifiedAt: null,
    createdAt: daysAgo(3),
    updatedAt: daysAgo(3),
  },
];

const SEED_ORDERS: (typeof order.$inferInsert)[] = [
  {
    id: "ord-ali-finished",
    userId: "user-ali-rezaei",
    productId: "prod-stars-1000",
    paymentId: "pay-ali-finished",
    productTitle: "خرید ۳٬۵۰۰ استارز تلگرام",
    amount: 3500 * UNIT_PRICE_IRT,
    currency: "IRT",
    status: "finished",
    starsAmount: 3500,
    telegramUsername: "@ali_rezaei_tg",
    telegramUserId: "512345678",
    telegramDisplayName: "Ali Rezaei",
    usdRateIrt: USD_RATE_IRT,
    unitPriceIrt: UNIT_PRICE_IRT,
    buyerFirstName: "علی",
    buyerLastName: "رضایی",
    buyerNationalCode: "0012345679",
    createdAt: daysAgo(12),
    updatedAt: daysAgo(11),
  },
  {
    id: "ord-sara-finished",
    userId: "user-sara-mohammadi",
    productId: "prod-stars-250",
    paymentId: "pay-sara-finished",
    productTitle: "خرید ۵۰۰ استارز تلگرام",
    amount: 500 * UNIT_PRICE_IRT,
    currency: "IRT",
    status: "finished",
    starsAmount: 500,
    telegramUsername: "@sara_mohammadi",
    telegramUserId: "623456789",
    telegramDisplayName: "Sara Mohammadi",
    usdRateIrt: USD_RATE_IRT,
    unitPriceIrt: UNIT_PRICE_IRT,
    buyerFirstName: "سارا",
    buyerLastName: "محمدی",
    buyerNationalCode: "0060495812",
    createdAt: daysAgo(8),
    updatedAt: daysAgo(8),
  },
  {
    id: "ord-mehdi-queued",
    userId: "user-mehdi-karimi",
    productId: "prod-stars-250",
    paymentId: "pay-mehdi-queued",
    productTitle: "خرید ۲۵۰ استارز تلگرام",
    amount: 250 * UNIT_PRICE_IRT,
    currency: "IRT",
    status: "paid",
    starsAmount: 250,
    telegramUsername: "@mehdi_karimi_dev",
    telegramUserId: "734567890",
    telegramDisplayName: "Mehdi Karimi",
    usdRateIrt: USD_RATE_IRT,
    unitPriceIrt: UNIT_PRICE_IRT,
    buyerFirstName: "مهدی",
    buyerLastName: "کریمی",
    buyerNationalCode: null,
    createdAt: hoursAgo(10),
    updatedAt: hoursAgo(10),
  },
  {
    id: "ord-reza-processing",
    userId: "user-reza-hosseini",
    productId: "prod-stars-1000",
    paymentId: "pay-reza-processing",
    productTitle: "خرید ۱٬۰۰۰ استارز تلگرام",
    amount: 1000 * UNIT_PRICE_IRT,
    currency: "IRT",
    status: "processing",
    starsAmount: 1000,
    telegramUsername: "@reza_hosseini_ir",
    telegramUserId: "845678901",
    telegramDisplayName: "Reza Hosseini",
    usdRateIrt: USD_RATE_IRT,
    unitPriceIrt: UNIT_PRICE_IRT,
    buyerFirstName: "رضا",
    buyerLastName: "حسینی",
    buyerNationalCode: "0079123457",
    createdAt: hoursAgo(5),
    updatedAt: hoursAgo(4),
  },
  {
    id: "ord-negar-failed",
    userId: "user-negar-ahmadi",
    productId: "prod-stars-50",
    paymentId: "pay-negar-failed",
    productTitle: "خرید ۱۰۰ استارز تلگرام",
    amount: 100 * UNIT_PRICE_IRT,
    currency: "IRT",
    status: "failed",
    starsAmount: 100,
    telegramUsername: "@negar_ahmadi",
    telegramUserId: "956789012",
    telegramDisplayName: "Negar Ahmadi",
    usdRateIrt: USD_RATE_IRT,
    unitPriceIrt: UNIT_PRICE_IRT,
    buyerFirstName: "نگار",
    buyerLastName: "احمدی",
    buyerNationalCode: null,
    createdAt: daysAgo(5),
    updatedAt: daysAgo(5),
  },
  {
    id: "ord-amir-cancelled",
    userId: "user-amir-naderi",
    productId: "prod-stars-50",
    paymentId: "pay-amir-cancelled",
    productTitle: "خرید ۱۵۰ استارز تلگرام",
    amount: 150 * UNIT_PRICE_IRT,
    currency: "IRT",
    status: "cancelled",
    starsAmount: 150,
    telegramUsername: "@amir_naderi",
    telegramUserId: "467890123",
    telegramDisplayName: "Amir Naderi",
    usdRateIrt: USD_RATE_IRT,
    unitPriceIrt: UNIT_PRICE_IRT,
    buyerFirstName: "امیر",
    buyerLastName: "نادری",
    buyerNationalCode: null,
    createdAt: daysAgo(3),
    updatedAt: daysAgo(3),
  },
];

const SEED_SUPPORT_TICKETS: (typeof supportTicket.$inferInsert)[] = [
  {
    id: "ticket-mehdi-open",
    userId: "user-mehdi-karimi",
    orderId: "ord-mehdi-queued",
    paymentId: "pay-mehdi-queued",
    title: "پیگیری وضعیت ارسال سفارش ۲۵۰ استارز",
    description:
      "سلام، پرداخت سفارش من با موفقیت انجام شده و در صف انجام است. لطفاً بفرمایید کی به حساب @mehdi_karimi_dev واریز می‌شود.",
    status: "open",
    adminAnswer: null,
    answeredById: null,
    answeredAt: null,
    closedById: null,
    closedAt: null,
    createdAt: hoursAgo(8),
    updatedAt: hoursAgo(6),
  },
  {
    id: "ticket-reza-answered",
    userId: "user-reza-hosseini",
    orderId: "ord-reza-processing",
    paymentId: "pay-reza-processing",
    title: "اطمینان از درستی آیدی تلگرام ثبت‌شده",
    description:
      "سلام وقت بخیر، مطمئن نیستم آیدی تلگرامم را با @ صحیح وارد کرده‌ام یا نه. ممنون می‌شوم بررسی کنید.",
    status: "answered",
    adminAnswer:
      "سلام رضا جان، آیدی @reza_hosseini_ir با نام Reza Hosseini تایید شده و سفارش شما در حال ارسال است.",
    answeredById: DEFAULT_ADMIN_ID,
    answeredAt: hoursAgo(3),
    closedById: null,
    closedAt: null,
    createdAt: hoursAgo(4),
    updatedAt: hoursAgo(3),
  },
  {
    id: "ticket-ali-closed",
    userId: "user-ali-rezaei",
    orderId: "ord-ali-finished",
    paymentId: "pay-ali-finished",
    title: "درخواست رسید سفارش ۳٬۵۰۰ استارز",
    description:
      "سلام، استارزها خیلی سریع واریز شد. برای ثبت در حساب شرکت به شماره پیگیری و تایید پرداخت نیاز داشتم.",
    status: "closed",
    adminAnswer:
      "سلام علی جان، سفارش با کد پیگیری 4589123001 با موفقیت تکمیل شده و جزئیات کامل آن در بخش پرداخت‌های پروفایل شما قابل مشاهده است.",
    answeredById: DEFAULT_ADMIN_ID,
    answeredAt: daysAgo(11),
    closedById: DEFAULT_ADMIN_ID,
    closedAt: daysAgo(10),
    createdAt: daysAgo(11),
    updatedAt: daysAgo(10),
  },
];

const SEED_SUPPORT_MESSAGES: (typeof supportTicketMessage.$inferInsert)[] = [
  {
    id: "msg-mehdi-1",
    ticketId: "ticket-mehdi-open",
    senderId: "user-mehdi-karimi",
    senderRole: "user",
    body: "سلام، پرداخت سفارش من با موفقیت انجام شده و در صف انجام است. لطفاً بفرمایید کی به حساب @mehdi_karimi_dev واریز می‌شود.",
    createdAt: hoursAgo(8),
  },
  {
    id: "msg-mehdi-2",
    ticketId: "ticket-mehdi-open",
    senderId: "user-mehdi-karimi",
    senderRole: "user",
    body: "شماره پیگیری پرداخت: 4589123003",
    createdAt: hoursAgo(6),
  },
  {
    id: "msg-reza-1",
    ticketId: "ticket-reza-answered",
    senderId: "user-reza-hosseini",
    senderRole: "user",
    body: "سلام وقت بخیر، مطمئن نیستم آیدی تلگرامم را با @ صحیح وارد کرده‌ام یا نه. ممنون می‌شوم بررسی کنید.",
    createdAt: hoursAgo(4),
  },
  {
    id: "msg-reza-2",
    ticketId: "ticket-reza-answered",
    senderId: DEFAULT_ADMIN_ID,
    senderRole: "admin",
    body: "سلام رضا جان، آیدی @reza_hosseini_ir با نام Reza Hosseini تایید شده و سفارش شما در حال ارسال است.",
    createdAt: hoursAgo(3),
  },
  {
    id: "msg-reza-3",
    ticketId: "ticket-reza-answered",
    senderId: "user-reza-hosseini",
    senderRole: "user",
    body: "ممنون از پاسخ سریع شما، منتظر واریز هستم.",
    createdAt: hoursAgo(2),
  },
  {
    id: "msg-ali-1",
    ticketId: "ticket-ali-closed",
    senderId: "user-ali-rezaei",
    senderRole: "user",
    body: "سلام، استارزها خیلی سریع واریز شد. برای ثبت در حساب شرکت به شماره پیگیری و تایید پرداخت نیاز داشتم.",
    createdAt: daysAgo(11),
  },
  {
    id: "msg-ali-2",
    ticketId: "ticket-ali-closed",
    senderId: DEFAULT_ADMIN_ID,
    senderRole: "admin",
    body: "سلام علی جان، سفارش با کد پیگیری 4589123001 با موفقیت تکمیل شده و جزئیات کامل آن در بخش پرداخت‌های پروفایل شما قابل مشاهده است.",
    createdAt: daysAgo(11),
  },
  {
    id: "msg-ali-3",
    ticketId: "ticket-ali-closed",
    senderId: "user-ali-rezaei",
    senderRole: "user",
    body: "سپاسگزارم، اطلاعات را دریافت کردم.",
    createdAt: daysAgo(10),
  },
];

const SEED_ARTICLES: (typeof article.$inferInsert)[] = [
  {
    id: "art-what-is-telegram-stars",
    title: "استارز تلگرام (Telegram Stars) چیست و چه کاربردهایی دارد؟",
    slug: "what-is-telegram-stars",
    imageUrl: "",
    excerpt:
      "آشنایی کامل با واحد پرداخت دیجیتال تلگرام، کاربردهای آن در ربات‌ها و مینی‌اپ‌ها و نحوه استفاده امن در ایران.",
    content:
      "<h2>استارز تلگرام چیست؟</h2><p>تلگرام استارز (Telegram Stars) واحد پرداخت رسمی و درون‌برنامه‌ای تلگرام است که برای خرید کالاها و خدمات دیجیتال در ربات‌ها، مینی‌اپ‌ها و کانال‌ها معرفی شد.</p><h2>مهم‌ترین کاربردهای استارز</h2><ul><li>پرداخت درون ربات‌ها و مینی‌اپ‌های تلگرام</li><li>ارسال هدیه (Gift) به دوستان و مخاطبان</li><li>حمایت مالی از تولیدکنندگان محتوا و کانال‌ها</li><li>باز کردن پست‌های پولی و محتوای ویژه</li></ul><blockquote>در گت استارز می‌توانید بدون نیاز به کارت بین‌المللی و تنها با آیدی تلگرام، استارز مورد نیاز خود را با نرخ لحظه‌ای تهیه کنید.</blockquote>",
    category: "آموزش",
    readTimeMinutes: 4,
    isPublished: true,
    publishedAt: daysAgo(20),
    authorId: DEFAULT_ADMIN_ID,
    createdAt: daysAgo(20),
    updatedAt: daysAgo(18),
  },
  {
    id: "art-how-to-buy-stars-safely",
    title: "راهنمای گام‌به‌گام خرید استارز تلگرام با آیدی و بدون رمز عبور",
    slug: "how-to-buy-stars-safely",
    imageUrl: "",
    excerpt:
      "چطور در کمتر از چند دقیقه و بدون دادن رمز یا کد ورود، استارز را مستقیم به حساب تلگرام خود واریز کنیم؟",
    content:
      "<h2>خرید امن بدون نیاز به دسترسی به حساب</h2><p>برای دریافت استارز در تلگرام هیچ نیازی به ارسال رمز عبور، کد پیامک یا دسترسی به حساب کاربری وجود ندارد. تمام فرآیند تنها با یوزرنیم (آیدی عمومی) انجام می‌شود.</p><h2>مراحل خرید در گت استارز</h2><ol><li>مقدار استارز مورد نظر و آیدی تلگرام خود را وارد کنید.</li><li>اطلاعات استخراج‌شده حساب تلگرام را بررسی و تایید کنید.</li><li>پس از نمایش قیمت لحظه‌ای، وارد درگاه پرداخت بانکی شوید.</li><li>بلافاصله پس از تایید پرداخت، سفارش در صف ارسال فوری قرار می‌گیرد.</li></ol>",
    category: "راهنما",
    readTimeMinutes: 3,
    isPublished: true,
    publishedAt: daysAgo(16),
    authorId: DEFAULT_ADMIN_ID,
    createdAt: daysAgo(16),
    updatedAt: daysAgo(16),
  },
  {
    id: "art-aml-kyc-5m-rule",
    title: "چرا برای خریدهای بالای ۵ میلیون تومان احراز هویت لازم است؟",
    slug: "why-kyc-above-5-million-toman",
    imageUrl: "",
    excerpt:
      "بررسی دلیل درخواست نام، نام خانوادگی و کد ملی در سفارش‌های بالاتر از ۵ میلیون تومان برای جلوگیری از کلاهبرداری و پول‌شویی.",
    content:
      "<h2>شفافیت و امنیت در تراکنش‌های بزرگ</h2><p>مطابق سیاست‌های پیشگیری از پول‌شویی (AML) و حفاظت از کاربران، در سفارش‌هایی که مبلغ کل آن‌ها بیشتر از ۵ میلیون تومان است، ثبت نام و نام خانوادگی و کد ملی خریدار الزامی است.</p><p>این اطلاعات صرفاً برای تایید هویت پرداخت‌کننده نگهداری می‌شود و فقط یک بار نیاز است آن را تکمیل کنید.</p>",
    category: "قوانین و امنیت",
    readTimeMinutes: 3,
    isPublished: true,
    publishedAt: daysAgo(13),
    authorId: DEFAULT_ADMIN_ID,
    createdAt: daysAgo(13),
    updatedAt: daysAgo(13),
  },
  {
    id: "art-stars-pricing-usd-rate",
    title: "قیمت استارز تلگرام چطور بر اساس نرخ لحظه‌ای دلار محاسبه می‌شود؟",
    slug: "stars-pricing-live-usd-rate",
    imageUrl: "",
    excerpt: "معرفی فرمول شفاف قیمت‌گذاری استارز در گت استارز و دلیل تغییر جزئی قیمت در طول روز.",
    content:
      "<h2>شفافیت در نرخ‌گذاری</h2><p>قیمت هر استارز به صورت ارزی مشخص است و مبلغ تومانی سفارش شما دقیقاً بر اساس نرخ لحظه‌ای دلار محاسبه می‌شود.</p><p>پیش از انتقال به درگاه پرداخت، مبلغ نهایی و نرخ پایه به صورت شفاف به شما نمایش داده می‌شود و پس از ثبت سفارش ثابت می‌ماند.</p>",
    category: "بازار",
    readTimeMinutes: 4,
    isPublished: true,
    publishedAt: daysAgo(10),
    authorId: DEFAULT_ADMIN_ID,
    createdAt: daysAgo(10),
    updatedAt: daysAgo(10),
  },
  {
    id: "art-telegram-gifts-guide",
    title: "آشنایی با هدیه‌های تلگرام (Telegram Gifts) و تبدیل آن‌ها به استارز",
    slug: "telegram-gifts-and-stars-guide",
    imageUrl: "",
    excerpt:
      "همه چیز درباره ارسال هدیه در تلگرام با استارز و نمایش کلکسیون هدیه‌ها در پروفایل کاربری.",
    content:
      "<h2>هدیه‌های دیجیتال تلگرام</h2><p>کاربران تلگرام می‌توانند با استفاده از استارز، هدیه‌های انیمیشنی متنوعی برای دوستان خود ارسال کنند. گیرنده می‌تواند هدیه را در پروفایل خود نمایش دهد یا معادل استارز آن را دریافت کند.</p><p>این قابلیت یکی از محبوب‌ترین کاربردهای روزمره استارز در میان کاربران ایرانی است.</p>",
    category: "آموزش",
    readTimeMinutes: 5,
    isPublished: true,
    publishedAt: daysAgo(7),
    authorId: DEFAULT_ADMIN_ID,
    createdAt: daysAgo(7),
    updatedAt: daysAgo(7),
  },
  {
    id: "art-monetize-channels-with-stars",
    title: "چطور صاحبان کانال‌ها از استارز تلگرام درآمد کسب می‌کنند؟",
    slug: "monetize-telegram-channels-with-stars",
    imageUrl: "",
    excerpt:
      "مرور روش‌های فعال‌سازی محتوای ویژه، ری‌اکشن استارز و لینک‌های اشتراک پولی برای مدیران کانال.",
    content:
      "<h2>کسب درآمد برای تولیدکنندگان محتوا</h2><p>تلگرام ابزارهای متعددی مانند پست‌های قفل‌شده با استارز، واکنش‌های پولی و دعوت‌نامه‌های اشتراکی را در اختیار صاحبان کانال قرار داده است.</p><p>با فعال‌سازی این امکانات، مخاطبان به سادگی از طریق استارز از محتوای شما حمایت می‌کنند.</p>",
    category: "کسب‌وکار",
    readTimeMinutes: 6,
    isPublished: true,
    publishedAt: daysAgo(4),
    authorId: DEFAULT_ADMIN_ID,
    createdAt: daysAgo(4),
    updatedAt: daysAgo(4),
  },
  {
    id: "art-common-payment-issues",
    title: "اگر پرداخت انجام شد اما وضعیت سفارش تغییر نکرد چه کار کنیم؟",
    slug: "troubleshooting-pending-payments",
    imageUrl: "",
    excerpt:
      "راهنمای بررسی سریع پرداخت‌های در انتظار تایید، دکمه استعلام مجدد و ثبت تیکت پشتیبانی.",
    content:
      "<h2>بررسی وضعیت پرداخت</h2><p>اگر پس از پرداخت بانکی به صفحه نتیجه بازنگشتید یا سفارش در وضعیت در انتظار باقی ماند، می‌توانید از بخش سفارشات پروفایل وضعیت را بررسی کنید.</p><p>در صورت نیاز به پیگیری سریع‌تر، یک تیکت پشتیبانی ثبت کرده و سفارش و پرداخت مرتبط را روی آن سنجاق کنید تا تیم گت استارز فوراً موضوع را بررسی کند.</p>",
    category: "پشتیبانی",
    readTimeMinutes: 3,
    isPublished: true,
    publishedAt: daysAgo(2),
    authorId: DEFAULT_ADMIN_ID,
    createdAt: daysAgo(2),
    updatedAt: daysAgo(2),
  },
  {
    id: "art-draft-mini-apps",
    title: "پیش‌نویس: آینده مینی‌اپ‌های تلگرام و پرداخت با استارز در سال جدید",
    slug: "future-of-telegram-mini-apps-draft",
    imageUrl: "",
    excerpt: "بررسی روند رشد مینی‌اپ‌های تلگرامی و جایگاه استارز در اکوسیستم پرداخت.",
    content:
      "<h2>رشد سریع مینی‌اپ‌ها</h2><p>این مقاله در حال تکمیل است و پس از ویرایش نهایی توسط ادمین در بخش مقالات سایت منتشر خواهد شد.</p>",
    category: "اخبار",
    readTimeMinutes: 5,
    isPublished: false,
    publishedAt: null,
    authorId: DEFAULT_ADMIN_ID,
    createdAt: daysAgo(1),
    updatedAt: daysAgo(1),
  },
];

const SEED_REVIEWS: (typeof review.$inferInsert)[] = [
  {
    id: "rev-ali-1",
    userId: "user-ali-rezaei",
    authorName: "علی رضایی",
    telegramHandle: "@ali_rezaei_tg",
    purchasedStars: 3500,
    rating: 5,
    comment:
      "سفارش ۳۵۰۰ استارز را ثبت کردم و مراحل تایید هویت خیلی روان بود. واریز استارز بدون هیچ مشکلی و سریع انجام شد.",
    isApproved: true,
    isFeatured: true,
    approvedById: DEFAULT_ADMIN_ID,
    approvedAt: daysAgo(10),
    createdAt: daysAgo(11),
    updatedAt: daysAgo(10),
  },
  {
    id: "rev-sara-1",
    userId: "user-sara-mohammadi",
    authorName: "سارا محمدی",
    telegramHandle: "@sara_mohammadi",
    purchasedStars: 500,
    rating: 5,
    comment:
      "بهترین ویژگی گت استارز استعلام لحظه‌ای آیدی تلگرام قبل از پرداخت است؛ خیالم راحت بود که به حساب درستی واریز می‌شود.",
    isApproved: true,
    isFeatured: true,
    approvedById: DEFAULT_ADMIN_ID,
    approvedAt: daysAgo(7),
    createdAt: daysAgo(8),
    updatedAt: daysAgo(7),
  },
  {
    id: "rev-mehdi-1",
    userId: "user-mehdi-karimi",
    authorName: "مهدی کریمی",
    telegramHandle: "@mehdi_karimi_dev",
    purchasedStars: 250,
    rating: 5,
    comment:
      "قیمت‌ها نسبت به نرخ دلار کاملاً شفاف محاسبه می‌شود و محیط سایت روی موبایل خیلی سریع و خوانا است.",
    isApproved: true,
    isFeatured: true,
    approvedById: DEFAULT_ADMIN_ID,
    approvedAt: daysAgo(5),
    createdAt: daysAgo(6),
    updatedAt: daysAgo(5),
  },
  {
    id: "rev-reza-1",
    userId: "user-reza-hosseini",
    authorName: "رضا حسینی",
    telegramHandle: "@reza_hosseini_ir",
    purchasedStars: 1000,
    rating: 5,
    comment:
      "پشتیبانی داخل پنل کاربری عالی است و امکان سنجاق کردن سفارش به تیکت باعث شد خیلی سریع جواب بگیرم.",
    isApproved: true,
    isFeatured: true,
    approvedById: DEFAULT_ADMIN_ID,
    approvedAt: daysAgo(3),
    createdAt: daysAgo(4),
    updatedAt: daysAgo(3),
  },
  {
    id: "rev-sara-2",
    userId: "user-sara-mohammadi",
    authorName: "سارا محمدی",
    telegramHandle: "@sara_mohammadi",
    purchasedStars: 500,
    rating: 4,
    comment: "فرآیند خرید ساده و سریع بود، در خریدهای بعدی هم قطعاً از گت استارز استفاده می‌کنم.",
    isApproved: true,
    isFeatured: false,
    approvedById: DEFAULT_ADMIN_ID,
    approvedAt: daysAgo(2),
    createdAt: daysAgo(2),
    updatedAt: daysAgo(2),
  },
  {
    id: "rev-negar-pending",
    userId: "user-negar-ahmadi",
    authorName: "نگار احمدی",
    telegramHandle: "@negar_ahmadi",
    purchasedStars: 100,
    rating: 4,
    comment:
      "راهنمای سایت کامل بود و کار با فرم خرید خیلی راحت است. این نظر منتظر تایید ادمین است.",
    isApproved: false,
    isFeatured: false,
    approvedById: null,
    approvedAt: null,
    createdAt: hoursAgo(18),
    updatedAt: hoursAgo(18),
  },
];

const SEED_SITE_FEATURES: (typeof siteFeature.$inferInsert)[] = [
  {
    id: "feat-fast-delivery",
    icon: "zap",
    title: "تحویل سریع و خودکار",
    description: "بلافاصله پس از تایید پرداخت، سفارش شما در صف ارسال فوری قرار می‌گیرد.",
    badge: "سریع‌ترین",
    isFeatured: true,
    sortOrder: 0,
    createdAt: daysAgo(50),
    updatedAt: daysAgo(10),
  },
  {
    id: "feat-username-only",
    icon: "at-sign",
    title: "خرید فقط با آیدی تلگرام",
    description: "بدون نیاز به رمز عبور، کد ورود یا دسترسی به حساب کاربری تلگرام شما.",
    badge: "امن",
    isFeatured: true,
    sortOrder: 1,
    createdAt: daysAgo(50),
    updatedAt: daysAgo(10),
  },
  {
    id: "feat-live-rate",
    icon: "trending-up",
    title: "قیمت‌گذاری لحظه‌ای و شفاف",
    description: "محاسبه دقیق مبلغ نهایی استارز بر اساس نرخ لحظه‌ای دلار پیش از انتقال به درگاه.",
    badge: null,
    isFeatured: false,
    sortOrder: 2,
    createdAt: daysAgo(50),
    updatedAt: daysAgo(10),
  },
  {
    id: "feat-safe-payment",
    icon: "shield-check",
    title: "استعلام حساب و پرداخت ایمن",
    description: "نمایش نام و اطلاعات واقعی اکانت تلگرام قبل از پرداخت برای جلوگیری از اشتباه.",
    badge: null,
    isFeatured: false,
    sortOrder: 3,
    createdAt: daysAgo(50),
    updatedAt: daysAgo(10),
  },
  {
    id: "feat-gifts-apps",
    icon: "gift",
    title: "مناسب هدیه و مینی‌اپ‌ها",
    description: "قابل استفاده در تمام ربات‌ها، مینی‌اپ‌ها، پست‌های ویژه و ارسال گیفت تلگرام.",
    badge: null,
    isFeatured: false,
    sortOrder: 4,
    createdAt: daysAgo(50),
    updatedAt: daysAgo(10),
  },
  {
    id: "feat-support",
    icon: "headphones",
    title: "پشتیبانی اختصاصی با تیکت",
    description: "ثبت تیکت مستقیم با امکان سنجاق کردن سفارش و پرداخت برای پیگیری دقیق و سریع.",
    badge: null,
    isFeatured: false,
    sortOrder: 5,
    createdAt: daysAgo(50),
    updatedAt: daysAgo(10),
  },
];

const SEED_SITE_FAQS: (typeof siteFaq.$inferInsert)[] = [
  {
    id: "faq-what-is-stars",
    question: "استارز تلگرام چیست و در کجا استفاده می‌شود؟",
    answer:
      "استارز (Telegram Stars) واحد پرداخت رسمی تلگرام برای خرید خدمات دیجیتال، استفاده از ربات‌ها و مینی‌اپ‌ها، حمایت از کانال‌ها و ارسال هدیه به دوستان است.",
    sortOrder: 0,
    createdAt: daysAgo(50),
    updatedAt: daysAgo(10),
  },
  {
    id: "faq-need-password",
    question: "آیا برای خرید استارز نیاز به رمز عبور یا کد تلگرام است؟",
    answer:
      "خیر. تمام فرآیند تنها با آیدی عمومی تلگرام (Username) انجام می‌شود و قبل از پرداخت، اطلاعات حساب استخراج‌شده برای تایید به شما نمایش داده خواهد شد.",
    sortOrder: 1,
    createdAt: daysAgo(50),
    updatedAt: daysAgo(10),
  },
  {
    id: "faq-delivery-time",
    question: "زمان واریز استارز چقدر است؟",
    answer:
      "پس از تایید موفق پرداخت در درگاه بانکی، سفارش شما بلافاصله در صف انجام قرار می‌گیرد و در کوتاه‌ترین زمان به حساب تلگرام شما ارسال می‌شود.",
    sortOrder: 2,
    createdAt: daysAgo(50),
    updatedAt: daysAgo(10),
  },
  {
    id: "faq-kyc-threshold",
    question: "چرا در خریدهای بالای ۵ میلیون تومان کد ملی دریافت می‌شود؟",
    answer:
      "به منظور رعایت قوانین پیشگیری از پول‌شویی و حفظ امنیت کاربران، برای سفارش‌هایی با مبلغ بیشتر از ۵ میلیون تومان وارد کردن نام، نام خانوادگی و کد ملی الزامی است.",
    sortOrder: 3,
    createdAt: daysAgo(50),
    updatedAt: daysAgo(10),
  },
  {
    id: "faq-active-order-limit",
    question: "آیا می‌توانم هم‌زمان چند سفارش باز ثبت کنم؟",
    answer:
      "برای جلوگیری از خطا و پردازش دقیق‌تر، اگر سفارش فعالی در صف انجام داشته باشید باید پس از تکمیل آن سفارش جدید ثبت کنید.",
    sortOrder: 4,
    createdAt: daysAgo(50),
    updatedAt: daysAgo(10),
  },
  {
    id: "faq-support-ticket",
    question: "اگر در پرداخت یا دریافت سفارش سوالی داشتم چطور پیگیری کنم؟",
    answer:
      "از بخش پشتیبانی در پروفایل کاربری خود تیکت جدید ثبت کنید و در صورت تمایل سفارش و پرداخت مرتبط را به آن سنجاق کنید تا تیم پشتیبانی در سریع‌ترین زمان پاسخ دهد.",
    sortOrder: 5,
    createdAt: daysAgo(50),
    updatedAt: daysAgo(10),
  },
];

async function seedDatabase() {
  const log = createLogger("db", "system");

  try {
    const result = await db.transaction(async (tx) => {
      // Truncate every table in the public schema inside the transaction so FK constraints
      // (including ON DELETE RESTRICT) are cleared atomically and roll back on any insert failure.
      const tablesResult = await tx.execute<{ tablename: string }>(sql`
        SELECT tablename
        FROM pg_tables
        WHERE schemaname = 'public'
      `);

      const tableNames = tablesResult.rows.map((row) => row.tablename);
      if (tableNames.length > 0) {
        const tableIdentifiers = sql.join(
          tableNames.map((name) => sql.identifier(name)),
          sql.raw(", "),
        );
        await tx.execute(sql`TRUNCATE TABLE ${tableIdentifiers} RESTART IDENTITY CASCADE`);
      }

      await tx.insert(user).values(SEED_USERS);
      await tx.insert(session).values(SEED_SESSIONS);
      await tx.insert(account).values(SEED_ACCOUNTS);
      await tx.insert(verification).values(SEED_VERIFICATIONS);
      await tx.insert(product).values(SEED_PRODUCTS);
      await tx.insert(payment).values(SEED_PAYMENTS);
      await tx.insert(order).values(SEED_ORDERS);
      await tx.insert(supportTicket).values(SEED_SUPPORT_TICKETS);
      await tx.insert(supportTicketMessage).values(SEED_SUPPORT_MESSAGES);
      await tx.insert(article).values(SEED_ARTICLES);
      await tx.insert(review).values(SEED_REVIEWS);
      await tx.insert(siteFeature).values(SEED_SITE_FEATURES);
      await tx.insert(siteFaq).values(SEED_SITE_FAQS);

      return {
        truncatedTables: tableNames.length,
        admin: {
          id: DEFAULT_ADMIN_ID,
          name: DEFAULT_ADMIN_NAME,
          phoneNumber: DEFAULT_ADMIN_PHONE,
        },
        counts: {
          user: SEED_USERS.length,
          session: SEED_SESSIONS.length,
          account: SEED_ACCOUNTS.length,
          verification: SEED_VERIFICATIONS.length,
          product: SEED_PRODUCTS.length,
          payment: SEED_PAYMENTS.length,
          order: SEED_ORDERS.length,
          supportTicket: SEED_SUPPORT_TICKETS.length,
          supportTicketMessage: SEED_SUPPORT_MESSAGES.length,
          article: SEED_ARTICLES.length,
          review: SEED_REVIEWS.length,
          siteFeature: SEED_SITE_FEATURES.length,
          siteFaq: SEED_SITE_FAQS.length,
        },
      };
    });

    log.info("Database wiped and seeded successfully", result);
  } catch (error) {
    log.error("Failed to reset and seed database", error);
    process.exitCode = 1;
  } finally {
    await db.$client.end();
  }
}

void seedDatabase();
