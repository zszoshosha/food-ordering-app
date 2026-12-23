"use client";

import { createPusherClient } from "@/lib/pusher-client";
import { OrderStatus } from "@/lib/order-state-machine";
import {
  BadgeCheck,
  Bike,
  Check,
  ChefHat,
  CircleX,
  PackageCheck,
  ReceiptText,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";

const steps = [
  {
    status: OrderStatus.PENDING,
    labelKey: "status.pending",
    descriptionKey: "statusDescription.pending",
    Icon: ReceiptText,
  },
  {
    status: OrderStatus.CONFIRMED,
    labelKey: "status.confirmed",
    descriptionKey: "statusDescription.confirmed",
    Icon: BadgeCheck,
  },
  {
    status: OrderStatus.PREPARING,
    labelKey: "status.preparing",
    descriptionKey: "statusDescription.preparing",
    Icon: ChefHat,
  },
  {
    status: OrderStatus.OUT_FOR_DELIVERY,
    labelKey: "status.outForDelivery",
    descriptionKey: "statusDescription.outForDelivery",
    Icon: Bike,
  },
  {
    status: OrderStatus.DELIVERED,
    labelKey: "status.delivered",
    descriptionKey: "statusDescription.delivered",
    Icon: PackageCheck,
  },
];

/**
 * Visual order-status timeline (pending → confirmed → preparing →
 * out for delivery → delivered) with live Pusher updates. The progress
 * fill is anchored to the inline start, so it grows right-to-left in
 * Arabic and left-to-right in English.
 */
const OrderTrackingClient = ({
  orderId,
  initialStatus,
}: {
  orderId: string;
  initialStatus: number;
}) => {
  const t = useTranslations("orders");
  const [status, setStatus] = useState(initialStatus);

  useEffect(() => {
    const pusher = createPusherClient();
    if (!pusher) {
      return;
    }

    const channel = pusher.subscribe(`order-${orderId}`);

    const onUpdate = (payload: { orderId: string; status: number }) => {
      if (payload.orderId === orderId) {
        setStatus(payload.status);
      }
    };

    channel.bind("order-status-updated", onUpdate);

    return () => {
      channel.unbind("order-status-updated", onUpdate);
      pusher.unsubscribe(`order-${orderId}`);
      pusher.disconnect();
    };
  }, [orderId]);

  const activeIndex = useMemo(() => {
    return steps.findIndex((step) => step.status === status);
  }, [status]);

  const isCancelled = status === OrderStatus.CANCELLED;
  const currentStep = activeIndex >= 0 ? steps[activeIndex] : null;
  // Fill runs between the first and last node centres (grid of 5 columns,
  // centres at 10%…90%), anchored to the inline start for RTL.
  const fillPercent =
    activeIndex >= 0 ? (activeIndex / (steps.length - 1)) * 80 : 0;

  return (
    <section className="rounded-xl border bg-card p-6 shadow-sm">
      <h2 className="text-xl font-semibold">{t("trackingTitle")}</h2>

      {isCancelled ? (
        <p className="mt-4 flex items-center gap-2 rounded-lg bg-rose-50 p-3 text-sm font-medium text-rose-700">
          <CircleX className="h-5 w-5 shrink-0" aria-hidden="true" />
          {t("cancelled")}
        </p>
      ) : (
        <div className="mt-8">
          <ol className="relative grid grid-cols-5">
            <span
              aria-hidden="true"
              className="absolute start-[10%] end-[10%] top-6 h-1 rounded-full bg-muted"
            />
            <span
              aria-hidden="true"
              className="absolute start-[10%] top-6 h-1 rounded-full bg-primary transition-all duration-500"
              style={{ width: `${fillPercent}%` }}
            />
            {steps.map((step, index) => {
              const isCompleted = index < activeIndex;
              const isCurrent = index === activeIndex;
              const { Icon } = step;

              return (
                <li
                  key={step.status}
                  aria-current={isCurrent ? "step" : undefined}
                  className="relative flex flex-col items-center gap-2 px-0.5 text-center"
                >
                  <span
                    className={`relative flex h-12 w-12 items-center justify-center rounded-full border-2 transition-colors ${
                      isCompleted
                        ? "border-primary bg-primary text-primary-foreground"
                        : isCurrent
                          ? "border-primary bg-background text-primary ring-4 ring-primary/15"
                          : "border-border bg-background text-muted-foreground"
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="h-6 w-6" aria-hidden="true" />
                    ) : (
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    )}
                    {isCurrent && step.status !== OrderStatus.DELIVERED ? (
                      <span
                        aria-hidden="true"
                        className="absolute -end-0.5 -top-0.5 h-3 w-3 animate-pulse rounded-full bg-primary ring-2 ring-background"
                      />
                    ) : null}
                  </span>
                  <span
                    className={`text-[11px] leading-4 sm:text-xs sm:leading-5 ${
                      isCurrent
                        ? "font-semibold text-primary"
                        : isCompleted
                          ? "font-medium text-foreground"
                          : "text-muted-foreground"
                    }`}
                  >
                    {t(step.labelKey)}
                  </span>
                </li>
              );
            })}
          </ol>

          <div
            aria-live="polite"
            className="mt-6 rounded-2xl border border-primary/20 bg-primary/5 p-4 text-center"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {t("currentStatus")}
            </p>
            <p className="mt-1 font-semibold text-primary">
              {currentStep ? t(currentStep.labelKey) : t("unknownStatus")}
            </p>
            {currentStep ? (
              <p className="mt-1 text-sm text-muted-foreground">
                {t(currentStep.descriptionKey)}
              </p>
            ) : null}
          </div>
        </div>
      )}
    </section>
  );
};

export default OrderTrackingClient;
