/**
 * CartItems Component
 * Displays all items in the shopping cart with details (size, extras, quantity)
 * Allows users to modify quantities, remove items, and manage their cart
 * Also handles persistence of cart to localStorage
 */
"use client";
import { useAppSelector, useAppDispatch } from "@/redux/hooks";
import {
  selectCartItems,
  removeCartItem,
  removeItemFromCart,
  addCartItem,
} from "@/redux/features/cartSlice";
import Image from "next/image";
import { ShoppingCart, Trash2, Minus, Plus } from "lucide-react";
import Link from "next/link";
import {
  getCartItemTotal,
  getCartItemUnitPrice,
  getCartQuantity,
} from "@/lib/cart";
import { formatCurrency, formatNumber } from "@/lib/formatters";
import { useLocale, useTranslations } from "next-intl";

const CartItems = () => {
  const t = useTranslations("cart");
  const tMenu = useTranslations("menu");
  const locale = useLocale();
  const items = useAppSelector(selectCartItems);
  const dispatch = useAppDispatch();

  /**
   * Increase quantity of an item by 1
   * Dispatches addCartItem action which handles duplicate detection
   */
  const handleIncreaseQuantity = (item: any) => {
    dispatch(addCartItem(item));
  };

  /**
   * Decrease quantity of an item by 1
   * Removes item completely if quantity reaches 0
   */
  const handleDecreaseQuantity = (id: string) => {
    dispatch(removeCartItem({ id }));
  };

  /**
   * Remove an item completely from the cart
   */
  const handleRemoveItem = (id: string) => {
    dispatch(removeItemFromCart({ id }));
  };

  // Show empty state if no items in cart
  if (items.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-10 text-center">
        <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
          <ShoppingCart className="h-7 w-7" aria-hidden="true" />
        </span>
        <p className="text-gray-500 text-lg mb-5">{t("empty")}</p>
        <Link
          href={`/${locale}/menu`}
          className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground transition hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          {t("browseMenu")}
        </Link>
      </div>
    );
  }

  // Render cart items with details and controls
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold mb-6">
        {t("itemsCount", { count: getCartQuantity(items) })}
      </h2>
      <div className="space-y-4">
        {items.map((item, index) => (
          <div
            key={`${item.id}-${index}`}
            className="flex gap-4 border-b pb-4 last:border-b-0"
          >
            {/* Product Image */}
            <div className="relative w-24 h-24 shrink-0">
              <Image
                src={item.image}
                alt={item.name}
                fill
                sizes="96px"
                className="object-cover rounded-lg"
              />
            </div>

            {/* Product Details */}
            <div className="flex-1">
              <h3 className="font-semibold text-lg mb-1">{item.name}</h3>

              {/* Size */}
              {item.size && (
                <p className="text-sm text-gray-600">
                  {t("size")}:{" "}
                  <span className="font-medium">
                    {tMenu.has(`sizes.${item.size.name}`)
                      ? tMenu(`sizes.${item.size.name}`)
                      : item.size.name}
                  </span>{" "}
                  ({formatCurrency(item.size.price, locale)})
                </p>
              )}

              {/* Extras */}
              {item.extras && item.extras.length > 0 && (
                <div className="text-sm text-gray-600 mt-1">
                  <span className="font-medium">{t("extras")}:</span>
                  <ul className="ms-4 list-disc">
                    {item.extras.map((extra, idx) =>
                      extra ? (
                        <li key={idx}>
                          {tMenu.has(`extras.${extra.name}`)
                            ? tMenu(`extras.${extra.name}`)
                            : extra.name}{" "}
                          ({formatCurrency(Number(extra.price || 0), locale)})
                        </li>
                      ) : null,
                    )}
                  </ul>
                </div>
              )}

              {/* Quantity Controls */}
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-1 rounded-full border border-border bg-muted/40 p-1">
                  <button
                    type="button"
                    onClick={() => handleDecreaseQuantity(item.id)}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-background shadow-sm transition hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                    aria-label={`${tMenu("decreaseQuantity")}: ${item.name}`}
                  >
                    <Minus className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span
                    aria-live="polite"
                    aria-label={`${t("quantity")}: ${formatNumber(item.quantity || 1, locale)}`}
                    className="min-w-8 text-center font-semibold"
                  >
                    {formatNumber(item.quantity || 1, locale)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleIncreaseQuantity(item)}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-background shadow-sm transition hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                    aria-label={`${tMenu("increaseQuantity")}: ${item.name}`}
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
                <span className="text-sm text-muted-foreground">
                  {t("each", {
                    price: formatCurrency(getCartItemUnitPrice(item), locale),
                  })}
                </span>
              </div>
            </div>

            {/* Price and Remove */}
            <div className="flex flex-col items-end justify-between">
              <button
                onClick={() => handleRemoveItem(item.id)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-red-500 transition hover:bg-red-50 hover:text-red-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
                aria-label={`${t("removeItem")}: ${item.name}`}
                title={t("removeItem")}
              >
                <Trash2 className="w-5 h-5" />
              </button>
              <div className="text-end">
                <p className="text-sm text-gray-500">{t("total")}</p>
                <p className="text-xl font-bold text-primary">
                  {formatCurrency(getCartItemTotal(item), locale)}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CartItems;
