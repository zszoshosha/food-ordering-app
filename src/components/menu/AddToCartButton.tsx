"use client";

import Image from "next/image";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTrigger,
} from "@/components/ui/dialog";
import { DialogTitle } from "@radix-ui/react-dialog";
import { Label } from "../ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { formatCurrency, formatNumber } from "@/lib/formatters";
import { Checkbox } from "@/components/ui/checkbox";
import { ProductWithRelations } from "@/types/Product";
import { Size, Extra, ProductSize } from "@prisma/client";
import { useMemo, useOptimistic, useState, useTransition } from "react";
import {
  addCartItem,
  removeCartItem,
  selectCartItems,
} from "@/redux/features/cartSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { getCartItemQuantity } from "@/lib/cart";
import { toast } from "sonner";
import { useLocale, useTranslations } from "next-intl";
import { SlidersHorizontal } from "lucide-react";
import { resolveProductImage } from "@/lib/productImages";

/**
 * Renders the add-to-cart trigger and customization dialog for a product.
 * Users can pick size, extras, and adjust quantity for the same configuration.
 * @param {Object} item - Product data with sizes and extras.
 */
const AddToCartButton = ({ item }: { item: ProductWithRelations }) => {
  const t = useTranslations("menu");
  const locale = useLocale();
  const cart = useAppSelector(selectCartItems);
  const extra = cart.find((cartItem) => cartItem.id === item.id)?.extras || [];
  const [selectedExtra, setSelectedExtra] = useState<Extra[]>(extra);
  const dispatch = useAppDispatch();
  const defaultSize =
    cart.find((cartItem) => cartItem.id === item.id)?.size ||
    item.sizes.find((size) => size.name.toUpperCase() === ProductSize.SMALL) ||
    item.sizes[0] ||
    null;
  const [selectedSize, setSelectedSize] = useState<Size | null>(defaultSize);
  const itemQuantity = getCartItemQuantity(item.id, cart);
  const [optimisticResetVersion, setOptimisticResetVersion] = useState(0);
  const [optimisticQuantity, applyOptimisticQuantity] = useOptimistic(
    { quantity: itemQuantity, resetVersion: optimisticResetVersion },
    (currentState, action: { type: "increase" | "decrease" }) => ({
      ...currentState,
      quantity:
        action.type === "increase"
          ? currentState.quantity + 1
          : Math.max(0, currentState.quantity - 1),
    }),
  );
  const [isPending, startTransition] = useTransition();
  const displayedQuantity = optimisticQuantity.quantity;
  const totalPrice = useMemo(() => {
    const extrasTotal = selectedExtra.reduce(
      (sum, extra) => sum + Number(extra?.price || 0),
      0,
    );
    return (
      Number(item.basePrice || 0) +
      Number(selectedSize?.price || 0) +
      extrasTotal
    );
  }, [item.basePrice, selectedSize?.price, selectedExtra]);

  const handleCartMutation = (type: "increase" | "decrease") => {
    const toastId = toast.loading(
      type === "increase" ? t("addingToCart") : t("updatingCart"),
    );

    startTransition(() => {
      applyOptimisticQuantity({ type });

      try {
        if (type === "increase") {
          dispatch(
            addCartItem({
              size: selectedSize ?? undefined,
              extras: selectedExtra,
              basePrice: item.basePrice,
              name: item.name,
              id: item.id,
              image: resolveProductImage(item),
            }),
          );
        } else {
          dispatch(removeCartItem({ id: item.id }));
        }

        toast.success(
          type === "increase" ? t("addedToCart") : t("cartUpdated"),
          {
            id: toastId,
          },
        );
      } catch {
        setOptimisticResetVersion((current) => current + 1);
        toast.error(t("cartUpdateFailed"), { id: toastId });
      }
    });
  };
  return (
    <Dialog>
      <>
        <DialogTrigger asChild>
          <Button
            type="button"
            size="lg"
            variant="outline"
            className="rounded-full px-5"
            aria-label={`${t("customize")}: ${item.name}`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            {t("customize")}
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-106.25 max-h-[85vh] overflow-y-auto">
          <DialogHeader className="items-center text-center">
            <span className="flex h-44 w-full items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-primary/5 to-amber-100/50 dark:to-amber-950/20">
              <Image
                src={resolveProductImage(item)}
                alt={item.name}
                width={640}
                height={360}
                sizes="(max-width: 640px) 90vw, 400px"
                className="h-full w-full object-cover"
              />
            </span>
            <DialogTitle className="pt-2 text-xl">{item.name}</DialogTitle>
            <DialogDescription className="leading-6">
              {item.description}
            </DialogDescription>
            <p className="text-sm font-bold text-primary">
              {t("from")}{" "}
              {formatCurrency(
                Number(item.basePrice || 0) +
                  (item.sizes.length
                    ? Math.min(
                        ...item.sizes.map((size: Size) => Number(size.price || 0)),
                      )
                    : 0),
                locale,
              )}
            </p>
          </DialogHeader>
          <div className="space-y-7">
            <div className="space-y-3">
              <h3 id={`${item.id}-pick-size`} className="text-sm font-semibold">
                {t("pickSize")}
              </h3>
              {item.sizes.length > 0 ? (
                <PickSize
                  sizes={item.sizes}
                  item={item}
                  selectedSize={selectedSize}
                  setSelectedSize={setSelectedSize}
                />
              ) : (
                <p className="text-sm text-muted-foreground">{t("noSizes")}</p>
              )}
            </div>
            <div className="space-y-3">
              <h3 id={`${item.id}-add-extras`} className="text-sm font-semibold">
                {t("anyExtras")}
              </h3>
              {item.extras.length > 0 ? (
                <Extras
                  extras={item.extras}
                  itemId={item.id}
                  selectedExtra={selectedExtra}
                  setSelectedExtra={setSelectedExtra}
                />
              ) : (
                <p className="text-sm text-muted-foreground">
                  {t("noExtras")}
                </p>
              )}
            </div>
          </div>
          <DialogFooter className="sticky -bottom-6 -mx-6 border-t border-border bg-background px-6 py-4">
            {displayedQuantity === 0 ? (
              <Button
                type="submit"
                onClick={() => handleCartMutation("increase")}
                disabled={isPending}
              >
                {t("addToCart")} {formatCurrency(totalPrice, locale)}
              </Button>
            ) : (
              <ChooseQuantity
                item={item}
                totalPrice={totalPrice}
                itemQuantity={displayedQuantity}
                isPending={isPending}
                onIncrease={() => handleCartMutation("increase")}
                onDecrease={() => handleCartMutation("decrease")}
              />
            )}
          </DialogFooter>
        </DialogContent>
      </>
    </Dialog>
  );
};

export default AddToCartButton;

/**
 * Renders size options as a radio group.
 * @param {Size[]} sizes - Available size options.
 * @param {ProductWithRelations} item - Product used to compute displayed price.
 */
function PickSize({
  sizes,
  item,
  selectedSize,
  setSelectedSize,
}: {
  sizes: Size[];
  item: ProductWithRelations;
  selectedSize: Size | null;
  setSelectedSize: React.Dispatch<React.SetStateAction<Size | null>>;
}) {
  const t = useTranslations("menu");
  const locale = useLocale();
  return (
    <RadioGroup
      aria-labelledby={`${item.id}-pick-size`}
      className="space-y-2"
      value={selectedSize?.id || ""}
      onValueChange={(value: string) => {
        const next = sizes.find((s) => s.id === value);
        if (next) {
          setSelectedSize(next);
        }
      }}
    >
      {sizes.map((size: Size) => {
        const inputId = `${item.id}-size-${size.id}`;
        const isSelected = selectedSize?.id === size.id;
        return (
          <div
            key={size.id}
            className={`flex items-center gap-3 rounded-xl border p-4 transition-colors ${
              isSelected
                ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                : "border-border bg-card hover:border-primary/50 hover:bg-accent"
            }`}
          >
            <RadioGroupItem value={size.id} id={inputId} />
            <Label
              htmlFor={inputId}
              className="flex flex-1 cursor-pointer items-center justify-between gap-3"
            >
              <span className="font-medium">
                {t.has(`sizes.${size.name}`)
                  ? t(`sizes.${size.name}`)
                  : size.name}
              </span>
              <span className="font-semibold text-primary">
                {formatCurrency(size.price + item.basePrice, locale)}
              </span>
            </Label>
          </div>
        );
      })}
    </RadioGroup>
  );
}

/**
 * Renders optional extras as checkboxes.
 * @param {Extra[]} extras - Available extra options.
 * @param {Extra[]} selectedExtra - Currently selected extras.
 * @param {React.Dispatch<React.SetStateAction<Extra[]>>} setSelectedExtra - State updater.
 */
function Extras({
  extras,
  itemId,
  selectedExtra,
  setSelectedExtra,
}: {
  extras: Extra[];
  itemId: string;
  selectedExtra: Extra[];
  setSelectedExtra: React.Dispatch<React.SetStateAction<Extra[]>>;
}) {
  const t = useTranslations("menu");
  const locale = useLocale();
  return (
    <div className="space-y-2" role="group" aria-labelledby={`${itemId}-add-extras`}>
      {extras.map((extra: Extra) => {
        const inputId = `${itemId}-extra-${extra.id}`;
        const isSelected = selectedExtra.some((e) => e.id === extra.id);
        return (
          <div
            key={extra.id}
            className={`flex items-center gap-3 rounded-xl border p-4 transition-colors ${
              isSelected
                ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                : "border-border bg-card hover:border-primary/50 hover:bg-accent"
            }`}
          >
            <Checkbox
              id={inputId}
              checked={isSelected}
              onCheckedChange={(checked) => {
                const isChecked = Boolean(checked);
                if (isChecked) {
                  setSelectedExtra([...selectedExtra, extra]);
                  return;
                }

                setSelectedExtra(
                  selectedExtra.filter((e) => e.id !== extra.id),
                );
              }}
            />
            <Label
              htmlFor={inputId}
              className="flex flex-1 cursor-pointer items-center justify-between gap-3 text-sm font-medium leading-none"
            >
              <span>
                {t.has(`extras.${extra.name}`)
                  ? t(`extras.${extra.name}`)
                  : extra.name}
              </span>
              <span className="font-semibold text-primary">
                +{formatCurrency(Number(extra.price || 0), locale)}
              </span>
            </Label>
          </div>
        );
      })}
    </div>
  );
}

/**
 * Quantity controls shown when an item configuration already exists in the cart.
 */
const ChooseQuantity = ({
  item,
  totalPrice,
  itemQuantity,
  isPending,
  onIncrease,
  onDecrease,
}: {
  item: ProductWithRelations;
  totalPrice: number;
  itemQuantity: number;
  isPending: boolean;
  onIncrease: () => void;
  onDecrease: () => void;
}) => {
  const t = useTranslations("menu");
  const locale = useLocale();
  return (
    <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-3 bg-muted/40 border border-border rounded-full px-3 py-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="rounded-full w-9 h-9 p-0"
          onClick={onDecrease}
          disabled={itemQuantity <= 1}
          aria-label={t("decreaseQuantity")}
        >
          -
        </Button>
        <span
          aria-live="polite"
          className="min-w-6 text-center font-semibold"
        >
          {formatNumber(itemQuantity, locale)}
        </span>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="rounded-full w-9 h-9 p-0"
          onClick={onIncrease}
          disabled={isPending}
          aria-label={t("increaseQuantity")}
        >
          +
        </Button>
      </div>

      <Button
        type="button"
        onClick={onIncrease}
        className="w-full sm:w-auto"
        disabled={isPending}
      >
        {t("addMore")} {formatCurrency(totalPrice, locale)}
      </Button>
    </div>
  );
};
