import React from "react";
import Link from "../link";
import { Routes } from "@/constants/enums";
import Navbar from "./Navbar";
import LanguageSwitcher from "../language-switcher";
import { Pizza } from "lucide-react";
import { useTranslations } from "next-intl";

/**
 * Header component for the site navigation.
 * Contains the logo, language switcher dropdown, and navigation menu.
 * The LanguageSwitcher was added to allow users to change language from any page.
 */
const Header = () => {
  const t = useTranslations("common");
  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/85 py-3 shadow-sm backdrop-blur-xl md:py-4">
      <div className="container flex items-center justify-between gap-4">
        <Link
          className="flex items-center gap-2 font-display text-2xl font-semibold tracking-tight text-primary"
          href={Routes.ROOT}
          aria-label={t("brand")}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white shadow-md shadow-primary/25">
            <Pizza className="h-5 w-5" />
          </span>
          <span className="hidden sm:inline">{t("brand")}</span>
        </Link>
        <div className="flex items-center gap-4">
          {/* Language switcher dropdown for changing locale (en/ar) */}
          <LanguageSwitcher />
          <Navbar />
        </div>
      </div>
    </header>
  );
};

export default Header;
