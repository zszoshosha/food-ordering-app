import DeliveryDashboard from "@/components/delivery/DeliveryDashboard";
import { requireAuth } from "@/lib/requireAuth";
import { getTranslations } from "next-intl/server";

/**
 * Delivery workspace for riders/staff handling out-for-delivery orders.
 */
const DeliveryPage = async ({
  params,
}: {
  params: Promise<{ locale: string }>;
}) => {
  const { locale } = await params;
  const t = await getTranslations("delivery");
  await requireAuth(locale);

  return (
    <main className="min-h-screen py-10 md:py-16">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-primary">
            {t("kicker")}
          </p>
          <h1 className="mt-3 text-4xl font-bold text-foreground md:text-5xl">
            {t("title")}
          </h1>
          <p className="mt-4 text-base leading-7 text-muted-foreground md:text-lg">
            {t("subtitle")}
          </p>
        </div>

        <DeliveryDashboard />
      </div>
    </main>
  );
};

export default DeliveryPage;
