// Removes ONLY demo data (isDemo: true). Real products, categories, coupons,
// orders and users are never touched. Run: npm run seed:remove
import mongoose from "mongoose";
import { Category } from "../models/Category";
import { Product } from "../models/Product";
import { Coupon } from "../models/Coupon";

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI missing — set it in .env.local");
  await mongoose.connect(uri);

  const products = await Product.deleteMany({ isDemo: true });
  const categories = await Category.deleteMany({ isDemo: true });
  const coupons = await Coupon.deleteMany({ isDemo: true });

  console.log(
    `Removed demo data: ${products.deletedCount} products, ${categories.deletedCount} categories, ${coupons.deletedCount} coupons.`,
  );
  console.log("Real data (orders, users, your own products) was not touched.");
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
