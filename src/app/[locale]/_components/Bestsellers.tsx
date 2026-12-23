import { useTranslations } from "next-intl";
import MainHeading from "@/components/main-heading";
import Menu from "@/components/menu";
import { getProductsByDb } from "@/server/db/product";
import React from "react";

/**
 * Bestsellers component displays a section of best-selling menu items.
 * Fetches products from the database and renders them in a menu grid.
 */
const Bestsellers = async () => {
  // Degrade to an empty section during a database outage instead of
  // failing the whole homepage; the failure itself is not cached.
  const bestSellers = await getProductsByDb().catch((error) => {
    console.error("Failed to load bestsellers:", error);
    return [];
  });

  return (
    <section className="section-gap">
      <div className="container">
        <div className="text-center mb-10">
          <BestsellersTitle />
        </div>
        <Menu items={bestSellers.slice(0, 6)} />
      </div>
    </section>
  );
};

function BestsellersTitle() {
  const t = useTranslations("bestsellers");
  return <MainHeading title={t("title")} subTitle={t("subtitle")} />;
}

export default Bestsellers;
