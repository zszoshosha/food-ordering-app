"use client";

import { useTranslations } from "next-intl";
import React from "react";
import MainHeading from "@/components/main-heading";
import Link from "@/components/link";
import { Routes } from "@/constants/enums";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { ABOUT_IMAGES } from "@/lib/productImages";

/**
 * About section component for the home page.
 * Displays a brief overview of the company with a call-to-action.
 */
const About = () => {
  const t = useTranslations("about");

  return (
    <section className="py-16 bg-gray-50">
      <div className="container">
        <MainHeading title={t("title")} subTitle={t("title")} />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mt-12 items-center">
          {/* Left Content */}
          <div className="space-y-6 text-start">
            <h2 className="text-3xl font-bold text-gray-900">
              {t("headline")}
            </h2>
            <p className="text-gray-600 leading-relaxed text-lg">
              {t("description1")}
            </p>
            <p className="text-gray-600 leading-relaxed">{t("description2")}</p>
            <div className="flex flex-wrap gap-4 pt-4">
              <Link href={`/${Routes.ABOUT}`}>
                <Button size="lg">{t("title")}</Button>
              </Link>
              <Link href={`/${Routes.MENU}`}>
                <Button size="lg" variant="outline">
                  {t("title")}
                </Button>
              </Link>
            </div>
          </div>

          {/* Right: photos + stats */}
          <div className="space-y-6">
            <div className="relative">
              <div className="relative aspect-4/3 overflow-hidden rounded-3xl shadow-lg ring-1 ring-black/5">
                <Image
                  src={ABOUT_IMAGES.interior}
                  alt={t("headline")}
                  fill
                  sizes="(max-width: 768px) 92vw, 45vw"
                  className="object-cover"
                />
              </div>
              <div className="absolute -bottom-6 start-6 hidden aspect-square w-36 overflow-hidden rounded-2xl shadow-xl ring-4 ring-white sm:block">
                <Image
                  src={ABOUT_IMAGES.ingredients}
                  alt={t("statsFresh")}
                  fill
                  sizes="144px"
                  className="object-cover"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-6 pt-4 sm:pt-8">
            <div className="bg-white p-6 rounded-lg shadow-md text-center">
              <div className="text-4xl font-bold text-primary mb-2">5+</div>
              <p className="text-gray-600">{t("statsYears")}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md text-center">
              <div className="text-4xl font-bold text-primary mb-2">10K+</div>
              <p className="text-gray-600">{t("statsCustomers")}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md text-center">
              <div className="text-4xl font-bold text-primary mb-2">50+</div>
              <p className="text-gray-600">{t("statsItems")}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-md text-center">
              <div className="text-4xl font-bold text-primary mb-2">100%</div>
              <p className="text-gray-600">{t("statsFresh")}</p>
            </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
