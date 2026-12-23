import { useLocale, useTranslations } from "next-intl";
import Link from "@/components/link";
import { buttonVariants } from "@/components/ui/button";
import { Routes } from "@/constants/enums";
import { ArrowRightCircle, Bike, Flame, ShieldCheck } from "lucide-react";
import Image from "next/image";
import { HERO_IMAGE } from "@/lib/productImages";

/**
 * Hero component for the homepage.
 * Prominent headline, order CTA, trust strip, and pizza imagery
 * over a warm gradient backdrop. Fully localized (en/ar, RTL-safe).
 */
const Hero = () => {
  const t = useTranslations("hero");
  const locale = useLocale();
  const isArabic = locale === "ar";

  const trustItems = [
    { icon: Bike, label: t("trustDelivery") },
    { icon: ShieldCheck, label: t("trustPayment") },
    { icon: Flame, label: t("trustFresh") },
  ];

  return (
    <section className="section-gap">
      <div className="container">
        <div className="relative overflow-hidden rounded-3xl border border-primary/10 bg-gradient-to-br from-primary/10 via-background to-amber-100/60 px-6 py-10 dark:to-amber-950/30 md:px-12 md:py-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -end-24 -top-24 h-72 w-72 rounded-full bg-primary/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-32 -start-16 h-72 w-72 rounded-full bg-amber-400/20 blur-3xl"
          />

          <div className="relative grid grid-cols-1 items-center gap-10 md:grid-cols-2">
            <div className="flex flex-col justify-center text-start">
              <span className="mb-4 inline-flex w-fit items-center rounded-full border border-primary/25 bg-background/70 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                {t("subtitle")}
              </span>
              <h1 className="font-display text-4xl font-bold leading-tight text-primary md:text-6xl lg:text-7xl">
                {t("title")}
              </h1>
              <p className="mt-4 max-w-xl text-lg text-muted-foreground">
                {t("description")}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href={`/${Routes.MENU}`}
                  className={`${buttonVariants({ size: "lg" })} inline-flex items-center gap-2 rounded-full px-8 uppercase shadow-lg shadow-primary/25 transition-transform hover:scale-[1.03]`}
                >
                  {t("orderNow")}
                  <ArrowRightCircle
                    className={`${isArabic ? "rotate-180" : ""} h-5 w-5`}
                  />
                </Link>
                <Link
                  href={`/${Routes.MENU}`}
                  className={`${buttonVariants({ size: "lg", variant: "outline" })} inline-flex items-center gap-2 rounded-full bg-background/70 px-8 font-semibold`}
                >
                  {t("viewMenu")}
                </Link>
              </div>

              <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3">
                {trustItems.map(({ icon: Icon, label }) => (
                  <li
                    key={label}
                    className="flex items-center gap-2 text-sm font-medium text-foreground/80"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <Icon className="h-4 w-4" />
                    </span>
                    {label}
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative mx-auto aspect-4/3 w-full max-w-xl md:aspect-square md:max-w-none">
              <div
                aria-hidden="true"
                className="absolute inset-6 rounded-full bg-gradient-to-tr from-primary/25 to-amber-300/30 blur-2xl"
              />
              <Image
                src={HERO_IMAGE}
                alt={t("title")}
                fill
                priority
                sizes="(max-width: 768px) 90vw, 45vw"
                className="relative rounded-[2rem] object-cover shadow-2xl ring-1 ring-black/10"
                loading="eager"
              />
              <span className="absolute bottom-4 start-4 inline-flex items-center gap-2 rounded-full bg-background/90 px-4 py-2 text-sm font-semibold text-primary shadow-lg backdrop-blur">
                <Flame className="h-4 w-4" aria-hidden="true" />
                {t("trustFresh")}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
