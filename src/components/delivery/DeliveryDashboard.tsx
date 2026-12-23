"use client";

import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/formatters";
import { ActionResponse } from "@/types/action-response";
import { MapPinned, PackageCheck, Truck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useLocale, useTranslations } from "next-intl";

type DeliveryOrder = {
  id: string;
  address: string;
  total: number;
  createdAt: string;
  user: {
    name: string;
    email: string;
  };
  orderItems: Array<{
    quantity: number;
  }>;
};

const DeliveryDashboard = () => {
  const t = useTranslations("delivery");
  const locale = useLocale();
  const [orders, setOrders] = useState<DeliveryOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchDeliveryOrders = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/delivery/orders", {
        cache: "no-store",
      });

      const payload = (await response.json()) as ActionResponse<
        DeliveryOrder[]
      >;

      if (!response.ok) {
        if (!payload.success && payload.error === "Unauthorized") {
          throw new Error(t("authError"));
        }

        if (!payload.success) {
          throw new Error(payload.error || t("loadFailed"));
        }

        throw new Error(t("loadFailed"));
      }

      if (!payload.success) {
        throw new Error(payload.error || t("loadFailed"));
      }

      setOrders(payload.data);
    } catch (error) {
      console.error("Error fetching delivery orders", error);
      const message = error instanceof Error ? error.message : t("loadFailed");
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeliveryOrders();
  }, []);

  const pendingCount = orders.length;
  const pendingRevenue = useMemo(
    () => orders.reduce((sum, order) => sum + Number(order.total || 0), 0),
    [orders],
  );

  const markDelivered = async (orderId: string) => {
    setUpdatingId(orderId);
    const toastId = toast.loading(t("markingDelivered"));

    try {
      const response = await fetch("/api/delivery/orders", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ orderId }),
      });

      const payload = (await response.json()) as ActionResponse<{
        id: string;
        status: number;
        updatedAt: string;
      }>;
      if (!response.ok) {
        if (!payload.success) {
          throw new Error(payload.error || t("markFailed"));
        }

        throw new Error(t("markFailed"));
      }

      setOrders((current) => current.filter((item) => item.id !== orderId));
      toast.success(t("markedDelivered"), { id: toastId });
    } catch (error) {
      const message = error instanceof Error ? error.message : t("markFailed");
      toast.error(message, { id: toastId });
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <section className="mt-8 rounded-3xl border bg-card p-6 shadow-sm md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-foreground">{t("queue")}</h2>
        <Button variant="outline" onClick={fetchDeliveryOrders}>
          {t("refresh")}
        </Button>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border bg-background p-4">
          <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
            {t("openDeliveries")}
          </p>
          <p className="mt-2 text-2xl font-semibold">{pendingCount}</p>
        </div>
        <div className="rounded-2xl border bg-background p-4">
          <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
            {t("queueValue")}
          </p>
          <p className="mt-2 text-2xl font-semibold">
            {formatCurrency(pendingRevenue, locale)}
          </p>
        </div>
        <div className="rounded-2xl border bg-background p-4">
          <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
            {t("avgEta")}
          </p>
          <p className="mt-2 text-2xl font-semibold">{t("etaValue")}</p>
        </div>
      </div>

      {loading ? (
        <p className="mt-6 text-sm text-muted-foreground">{t("loading")}</p>
      ) : orders.length === 0 ? (
        <div className="mt-6 rounded-2xl border bg-background p-6 text-center">
          <PackageCheck className="mx-auto h-8 w-8 text-primary" />
          <p className="mt-3 text-sm text-muted-foreground">{t("empty")}</p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((order) => {
            const itemCount = order.orderItems.reduce(
              (sum, item) => sum + item.quantity,
              0,
            );

            return (
              <article
                key={order.id}
                className="rounded-2xl border bg-background p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">#{order.id.slice(0, 8)}</p>
                    <p className="text-sm text-muted-foreground">
                      {order.user.name} - {order.user.email}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground flex items-center gap-1">
                      <MapPinned className="h-4 w-4" />
                      {order.address}
                    </p>
                  </div>
                  <div className="text-end">
                    <p className="font-semibold">
                      {formatCurrency(order.total, locale)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {t("itemsCount", { count: itemCount })}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex justify-end">
                  <Button
                    onClick={() => markDelivered(order.id)}
                    disabled={updatingId === order.id}
                    className="rounded-full"
                  >
                    <Truck className="me-2 h-4 w-4" />
                    {updatingId === order.id
                      ? t("updating")
                      : t("markDelivered")}
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default DeliveryDashboard;
