// End-to-end browser test (Playwright, run with: npm run e2e).
// Flow: product page → add to cart → checkout form → order success →
// admin verifies payment → shipped → delivered → tracking shows it.
// Needs the PRODUCTION server running on BASE (default localhost:3000).
import { chromium } from "playwright";
import mongoose from "mongoose";
import { connectDb } from "../../lib/db";
import { Order } from "../../models/Order";
import { User } from "../../models/User";
import { changeOrderStatus } from "../../services/orderAdmin";

const BASE = process.env.E2E_BASE_URL ?? "http://localhost:3000";
const PHONE = "01866666666";

function fail(message: string): never {
  console.error("❌ E2E FAILED:", message);
  process.exit(1);
}

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });

  // 1) Product page → add to cart
  await page.goto(`${BASE}/product/demo-rose-petite`, { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: /Add to Cart/i }).first().click();

  // 2) Cart drawer → checkout
  await page.getByRole("link", { name: /Checkout/i }).first().click();
  await page.waitForURL(/checkout/);

  // 3) Fill the checkout form
  await page.getByPlaceholder(/আপনার নাম/).fill("E2E Test Buyer");
  await page.getByPlaceholder(/মোবাইল নম্বর/).fill(PHONE);
  await page.getByPlaceholder(/সম্পূর্ণ ঠিকানা/).fill("E2E House 5, Road 7, Dhanmondi, Dhaka");
  const trxId = `E2E${Date.now().toString(36).toUpperCase()}`;
  await page.getByPlaceholder(/যে নম্বর থেকে টাকা পাঠিয়েছেন/).fill(PHONE);
  await page.getByPlaceholder(/Transaction ID/i).fill(trxId);
  await page.getByRole("button", { name: /^অর্ডার করুন$/ }).click();

  // 4) Success page
  await page.waitForURL(/order\/success/, { timeout: 20000 });
  const orderNumber = (await page.locator("text=/SC-[A-Z0-9]{4}-[A-Z0-9]{4}/").first().textContent())?.trim();
  if (!orderNumber) fail("order number not found on success page");
  console.log("✓ order placed in the browser:", orderNumber);

  // 5) Admin verifies → shipped → delivered (service level, same rules the UI calls)
  await connectDb();
  const admin = await User.findOne({ role: "admin" }).lean();
  if (!admin) fail("no admin user");
  const order = await Order.findOne({ orderNumber }).lean();
  if (!order) fail("order not in DB");
  const actor = { id: String(admin._id), name: admin.name };
  await changeOrderStatus(String(order._id), "confirmed", actor, { note: "e2e verify" });
  await changeOrderStatus(String(order._id), "shipped", actor);
  await changeOrderStatus(String(order._id), "delivered", actor);
  console.log("✓ admin flow: confirmed → shipped → delivered");

  // 6) Customer tracks the order
  await page.goto(`${BASE}/track-order`, { waitUntil: "domcontentloaded" });
  await page.getByPlaceholder(/অর্ডার নম্বর/).fill(orderNumber);
  await page.getByPlaceholder(/ফোন নম্বর/).fill(PHONE);
  await page.getByRole("button", { name: /অর্ডার খুঁজুন/ }).click();
  await page.locator("text=ডেলিভারি সম্পন্ন").first().waitFor({ timeout: 15000 });
  console.log("✓ tracking shows delivered");

  await browser.close();
  await mongoose.disconnect();
  console.log("✅ E2E PASSED");
}

main().catch((e) => fail((e as Error).message));
