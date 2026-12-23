"use client";

import {
  Check,
  CircleCheckBig,
  ClipboardList,
  CreditCard,
  ShoppingCart,
} from "lucide-react";
import { useTranslations } from "next-intl";

const STEPS = [
  { key: "cart", Icon: ShoppingCart },
  { key: "details", Icon: ClipboardList },
  { key: "payment", Icon: CreditCard },
  { key: "confirmation", Icon: CircleCheckBig },
] as const;

export type CheckoutStep = 1 | 2 | 3 | 4;

/**
 * Checkout progress indicator: Cart → Details → Payment → Confirmation.
 * Purely presentational — it reflects the step the customer is on and
 * never drives navigation or checkout state. The flex row follows the
 * document direction, so the steps run right-to-left in Arabic.
 */
const CheckoutSteps = ({ currentStep }: { currentStep: CheckoutStep }) => {
  const t = useTranslations("checkout");
  const currentIndex = currentStep - 1;
  // Fill runs between the first and last step centres (grid of 4 columns).
  const fillPercent = (currentIndex / (STEPS.length - 1)) * 100;

  return (
    <nav aria-label={t("stepsLabel")} className="mb-8">
      <ol className="relative grid grid-cols-4">
        <span
          aria-hidden="true"
          className="absolute start-[12.5%] end-[12.5%] top-5 h-1 rounded-full bg-muted"
        />
        <span
          aria-hidden="true"
          className="absolute start-[12.5%] top-5 h-1 rounded-full bg-primary transition-all duration-300"
          style={{ width: `${fillPercent * 0.75}%` }}
        />
        {STEPS.map(({ key, Icon }, index) => {
          const isCompleted = index < currentIndex;
          const isCurrent = index === currentIndex;

          return (
            <li
              key={key}
              aria-current={isCurrent ? "step" : undefined}
              className="relative flex flex-col items-center gap-2 px-1 text-center"
            >
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-colors ${
                  isCompleted
                    ? "border-primary bg-primary text-primary-foreground"
                    : isCurrent
                      ? "border-primary bg-background text-primary ring-4 ring-primary/15"
                      : "border-border bg-background text-muted-foreground"
                }`}
              >
                {isCompleted ? (
                  <Check className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Icon className="h-5 w-5" aria-hidden="true" />
                )}
              </span>
              <span
                className={`text-xs font-medium sm:text-sm ${
                  isCurrent
                    ? "font-semibold text-primary"
                    : isCompleted
                      ? "text-foreground"
                      : "text-muted-foreground"
                }`}
              >
                {t(`steps.${key}`)}
                {isCompleted ? (
                  <span className="sr-only"> ({t("stepCompleted")})</span>
                ) : isCurrent ? (
                  <span className="sr-only"> ({t("stepCurrent")})</span>
                ) : null}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default CheckoutSteps;
