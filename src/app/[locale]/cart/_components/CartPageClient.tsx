"use client";

import CartItems from "@/app/cart/_components/CartItems";
import CheckOut from "@/app/cart/_components/CheckOut";
import { useTranslations } from "next-intl";
import CheckoutSteps from "@/components/checkout/CheckoutSteps";

/**
 * Localized cart page UI rendered on the client.
 */
const CartPageClient = () => {
  const t = useTranslations("cart");

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">{t("title")}</h1>
      <CheckoutSteps currentStep={1} />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <CartItems />
        </div>
        <div className="lg:col-span-1">
          <CheckOut />
        </div>
      </div>
    </div>
  );
};

export default CartPageClient;
