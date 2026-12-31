// Seed script: first admin (from env), store settings, and DEMO catalog.
// Run: npm run seed   |   Remove demo data only: npm run seed:remove
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { User } from "../models/User";
import { Category } from "../models/Category";
import { Product, computeDerived } from "../models/Product";
import { Coupon } from "../models/Coupon";
import { Settings } from "../models/Settings";
import { demoCategories, demoProducts } from "../lib/dev/demo-data";

const DEFAULT_INSTRUCTIONS_BN =
  "উপরের নম্বরে Send Money করুন (Payment নয়)। টাকা পাঠানোর পর যে নম্বর থেকে পাঠিয়েছেন সেই নম্বর ও Transaction ID (TrxID) নিচে লিখুন।";

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI missing — set it in .env.local");
  await mongoose.connect(uri);

  // 1) Store settings (only created if missing — never overwrites real values)
  await Settings.updateOne(
    { key: "main" },
    {
      $setOnInsert: {
        bkash: { enabled: true, number: "01XXXXXXXXX", accountType: "personal", instructionsBn: DEFAULT_INSTRUCTIONS_BN },
        nagad: { enabled: true, number: "01XXXXXXXXX", accountType: "personal", instructionsBn: DEFAULT_INSTRUCTIONS_BN },
        deliveryChargeInsideDhaka: 70,
        deliveryChargeOutsideDhaka: 130,
      },
    },
    { upsert: true },
  );

  // 2) First admin from environment variables
  const phone = process.env.ADMIN_SEED_PHONE;
  const password = process.env.ADMIN_SEED_PASSWORD;
  if (phone && password) {
    const existing = await User.findOne({ phone });
    if (!existing) {
      await User.create({
        name: "Admin",
        phone,
        passwordHash: await bcrypt.hash(password, 12),
        role: "admin",
        mustChangePassword: true,
      });
      console.log(`Admin created: ${phone} (change the password after first login!)`);
    } else {
      console.log(`Admin already exists: ${phone} — not touched.`);
    }
  } else {
    console.log("ADMIN_SEED_PHONE / ADMIN_SEED_PASSWORD not set — admin not created.");
  }

  // 3) DEMO categories
  const categoryIds = new Map<string, mongoose.Types.ObjectId>();
  for (const [i, cat] of demoCategories.entries()) {
    const doc = await Category.findOneAndUpdate(
      { slug: cat.slug },
      { $set: { name: cat.nameEn, nameBn: cat.nameBn, image: cat.image, sortOrder: i, isActive: true, isDemo: true } },
      { upsert: true, returnDocument: "after" },
    );
    categoryIds.set(cat.slug, doc._id);
  }

  // 4) DEMO products
  for (const p of demoProducts) {
    const derived = computeDerived(p.variants);
    await Product.findOneAndUpdate(
      { slug: p.slug },
      {
        $set: {
          name: p.name,
          sku: `DEMO-${p.id.toUpperCase()}`,
          brand: "",
          category: categoryIds.get(p.categorySlug),
          categorySlug: p.categorySlug,
          descriptionBn: p.descriptionBn,
          images: p.images.map((img) => ({ url: img.src, publicId: "", alt: img.alt })),
          variants: p.variants,
          specs: p.specs,
          minPrice: derived.minPrice,
          totalStock: derived.totalStock,
          codAvailable: p.codAvailable ?? true,
          isPublished: true,
          isArchived: false,
          isFeatured: p.isFeatured,
          isNewArrival: p.isNew,
          isDemo: true,
        },
      },
      { upsert: true },
    );
  }

  // 5) One DEMO coupon for testing checkout
  await Coupon.findOneAndUpdate(
    { code: "DEMO10" },
    { $set: { type: "percent", value: 10, minOrder: 500, isActive: true, isDemo: true } },
    { upsert: true },
  );

  console.log(`Seed done: ${demoCategories.length} categories, ${demoProducts.length} DEMO products, coupon DEMO10.`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
