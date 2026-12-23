"use client";

import { Button } from "../ui/button";
import { Plus } from "lucide-react";
import { ProductWithRelations } from "@/types/Product";
import { addCartItem } from "@/redux/features/cartSlice";
import { useAppDispatch } from "@/redux/hooks";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { resolveProductImage } from "@/lib/productImages";

/**
 * One-tap add-to-cart for menu cards: adds the default (smallest/small)
 * size with no extras, reusing the same redux cart action as the
 * customization dialog. Customers who want extras use "Customize".
 */
const QuickAddButton = ({ item }: { item: ProductWithRelations }) => {
  const dispatch = useAppDispatch();
  const t = useTranslations("menu");

  const defaultSize =
    item.sizes.find((size) => size.name.toUpperCase() === "SMALL") ||
    [...item.sizes].sort(
      (a, b) => Number(a.price || 0) - Number(b.price || 0),
    )[0] ||
    undefined;

  const handleQuickAdd = () => {
    dispatch(
      addCartItem({
        size: defaultSize,
        extras: [],
        basePrice: item.basePrice,
        name: item.name,
        id: item.id,
        image: resolveProductImage(item),
      }),
    );
    toast.success(t("addedToCart"));
  };

  return (
    <Button
      type="button"
      size="lg"
      onClick={handleQuickAdd}
      className="flex-1 rounded-full text-white"
      aria-label={`${t("addToCart")}: ${item.name}`}
    >
      <Plus className="h-5 w-5" />
      {t("addToCart")}
    </Button>
  );
};

export default QuickAddButton;
