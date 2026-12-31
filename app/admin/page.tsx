// /admin — for now goes straight to the product list (dashboard in phase 3).
import { redirect } from "next/navigation";

export default function AdminIndexPage() {
  redirect("/admin/products");
}
