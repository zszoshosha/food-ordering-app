"use client";
import React from "react";
import Link from "next/link";
import { useAppSelector } from "@/redux/hooks";
import { selectCartItems } from "@/redux/features/cartSlice";
import { Button } from "@/components/ui/button";
import { getTotal } from "@/lib/cart";
import { formatCurrency } from "@/lib/formatters";
import { useLocale, useTranslations } from "next-intl";

/**
 * Order summary panel with subtotal, tax, shipping, and checkout actions.
 */
const CheckOut = () => {
  const t = useTranslations("cart");
  const locale = useLocale();
  const items = useAppSelector(selectCartItems);
  const subtotal = getTotal(items);
  const tax = subtotal * 0.1;
  const shipping = items.length > 0 ? 0 : 0;
  const total = subtotal + tax + shipping;

  return (
    <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
      <h2 className="text-xl font-semibold mb-4">{t("orderSummary")}</h2>
      <div className="grid grid-cols-2 gap-3 mb-4">
        <span className="text-gray-600">{t("subtotal")}:</span>
        <span className="text-end font-medium">
          {formatCurrency(subtotal, locale)}
        </span>

        <span className="text-gray-600">{t("tax")} (10%):</span>
        <span className="text-end font-medium">
          {formatCurrency(tax, locale)}
        </span>

        <span className="text-gray-600">{t("shipping")}:</span>
        <span className="text-end font-medium">
          {formatCurrency(shipping, locale)}
        </span>

        <div className="col-span-2 border-t pt-3 mt-2">
          <div className="grid grid-cols-2">
            <span className="text-lg font-semibold">{t("total")}:</span>
            <span className="text-end text-lg font-bold text-green-600">
              {formatCurrency(total, locale)}
            </span>
          </div>
        </div>
      </div>

      <Button
        className="w-full mb-3"
        size="lg"
        disabled={items.length === 0}
        asChild
      >
        <Link href={`/${locale}/pay`}>{t("checkout")}</Link>
      </Button>

      <Button variant="outline" className="w-full" asChild>
        <Link href={`/${locale}/menu`}>{t("continueShopping")}</Link>
      </Button>
    </div>
  );
};

export default CheckOut;
