import { Catalog } from "@/components/catalog";
export const metadata = { title: "Bulk Product Catalog" };
export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string | string[] }>;
}) {
  const params = await searchParams;
  const category =
    typeof params.category === "string" ? params.category : "all";
  return <Catalog key={category} initialCategory={category} />;
}
