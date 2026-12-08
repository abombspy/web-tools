import type { Metadata } from "next";
import CategoryPage from "@/components/CategoryPage";
import { getCategory } from "@/lib/content/catalog";

const category = getCategory("en", "real-estate-tax")!;

export const metadata: Metadata = {
  title: category.name,
  description: category.description,
};

export default function RealEstateTaxCategoryPageEn() {
  return <CategoryPage category={category} locale="en" />;
}
