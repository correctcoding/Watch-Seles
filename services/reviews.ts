// Review rules. THE honesty rule lives here: a review is accepted only when
// a DELIVERED order with that order number + phone contains this product.
import { Types } from "mongoose";
import { connectDb } from "@/lib/db";
import { Order } from "@/models/Order";
import { Review } from "@/models/Review";
import { Product } from "@/models/Product";
import type { ReviewInput } from "@/validators/account";

export class ReviewError extends Error {}

export async function submitReview(input: ReviewInput): Promise<void> {
  await connectDb();

  const order = await Order.findOne({
    orderNumber: input.orderNumber,
    "customer.phone": input.phone,
  }).lean();
  if (!order)
    throw new ReviewError("এই অর্ডার নম্বর ও ফোন নম্বরের মিল পাওয়া যায়নি।");
  if (order.status !== "delivered")
    throw new ReviewError(
      "শুধু ডেলিভারি সম্পন্ন হওয়া অর্ডার থেকেই রিভিউ দেওয়া যায়।",
    );
  const bought = order.items.some(
    (item) => String(item.product) === input.productId,
  );
  if (!bought)
    throw new ReviewError("এই অর্ডারে এই পণ্যটি ছিল না।");

  const existing = await Review.findOne({
    orderNumber: input.orderNumber,
    product: new Types.ObjectId(input.productId),
  }).lean();
  if (existing)
    throw new ReviewError("এই অর্ডার থেকে এই পণ্যের রিভিউ আগেই দেওয়া হয়েছে।");

  await Review.create({
    product: new Types.ObjectId(input.productId),
    orderNumber: input.orderNumber,
    phone: input.phone,
    displayName: order.customer.name,
    rating: input.rating,
    text: input.text,
  });
}

export interface PublicReview {
  displayName: string;
  rating: number;
  text: string;
  createdAt: string;
}

export async function getProductReviews(productId: string): Promise<{
  reviews: PublicReview[];
  average: number;
  count: number;
}> {
  await connectDb();
  const docs = await Review.find({
    product: new Types.ObjectId(productId),
    isHidden: false,
  })
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();
  const count = docs.length;
  const average = count
    ? Math.round((docs.reduce((s, r) => s + r.rating, 0) / count) * 10) / 10
    : 0;
  return {
    reviews: docs.map((r) => ({
      displayName: r.displayName,
      rating: r.rating,
      text: r.text,
      createdAt: r.createdAt.toISOString(),
    })),
    average,
    count,
  };
}

/** Admin: all reviews, newest first (moderation list). */
export async function listAllReviews() {
  await connectDb();
  const docs = await Review.find()
    .sort({ createdAt: -1 })
    .limit(200)
    .populate<{ product: { name: string; slug: string } | null }>({
      path: "product",
      select: "name slug",
      model: Product, // explicit model: registers the schema in this graph
    })
    .lean();
  return docs.map((r) => ({
    id: String(r._id),
    productName: r.product?.name ?? "(মুছে ফেলা পণ্য)",
    productSlug: r.product?.slug ?? "",
    orderNumber: r.orderNumber,
    displayName: r.displayName,
    rating: r.rating,
    text: r.text,
    isHidden: r.isHidden,
    createdAt: r.createdAt.toISOString(),
  }));
}

export async function setReviewHidden(
  reviewId: string,
  hidden: boolean,
): Promise<void> {
  await connectDb();
  await Review.updateOne({ _id: reviewId }, { $set: { isHidden: hidden } });
}
