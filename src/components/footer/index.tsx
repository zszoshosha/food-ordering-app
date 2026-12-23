import React from "react";
import Link from "../link";
import { Routes, Pages } from "@/constants/enums";
import { useTranslations } from "next-intl";
import { Clock, Mail, MapPin, Phone, Pizza } from "lucide-react";

/**
 * Footer component for the application.
 * Localized quick/support links (working routes only) and contact info.
 */
const Footer = () => {
  const t = useTranslations();
  const currentYear = new Date().getFullYear();

  const quickLinks = [
    { href: Routes.ROOT, label: t("common.home") },
    { href: `/${Routes.MENU}`, label: t("common.menu") },
    { href: `/${Routes.ABOUT}`, label: t("common.about") },
    { href: `/${Routes.CONTACT}`, label: t("common.contact") },
  ];

  const supportLinks = [
    { href: `/${Routes.CART}`, label: t("footer.cart") },
    { href: `/${Pages.ORDERS}`, label: t("footer.trackOrder") },
    { href: `/${Routes.CONTACT}`, label: t("common.contact") },
  ];

  const contactItems = [
    { icon: Phone, value: "+1 (555) 123-4567", dir: "ltr" as const },
    { icon: Mail, value: "info@pizzapalace.com", dir: "ltr" as const },
    { icon: MapPin, value: t("common.address"), dir: undefined },
    { icon: Clock, value: t("common.openingHoursShort"), dir: undefined },
  ];

  return (
    <footer className="mt-16 border-t border-slate-800 bg-slate-900 text-slate-300">
      <div className="container py-12">
        <div className="mb-8 grid grid-cols-1 gap-8 md:grid-cols-4">
          <div>
            <h3 className="mb-4 flex items-center gap-2 font-display text-2xl font-semibold text-white">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white">
                <Pizza className="h-5 w-5" />
              </span>
              {t("common.brand")}
            </h3>
            <p className="text-sm leading-relaxed text-slate-400">
              {t("footer.description")}
            </p>
          </div>

          <nav aria-label={t("footer.quickLinks")}>
            <h4 className="mb-4 font-semibold text-white">
              {t("footer.quickLinks")}
            </h4>
            <ul className="space-y-2.5 text-sm">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label={t("footer.support")}>
            <h4 className="mb-4 font-semibold text-white">
              {t("footer.support")}
            </h4>
            <ul className="space-y-2.5 text-sm">
              {supportLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h4 className="mb-4 font-semibold text-white">
              {t("footer.contact")}
            </h4>
            <ul className="space-y-2.5 text-sm">
              {contactItems.map(({ icon: Icon, value, dir }) => (
                <li key={value} className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0 text-primary" />
                  <span dir={dir}>{value}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-6 text-center text-sm text-slate-500">
          <p>
            &copy; {currentYear} {t("common.brand")}. {t("footer.rights")}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
