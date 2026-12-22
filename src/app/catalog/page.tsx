import { redirect } from "next/navigation";
// The full product list now lives on the home page.
export default function CatalogPage() {
  redirect("/#items");
}
