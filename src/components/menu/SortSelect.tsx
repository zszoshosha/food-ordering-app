"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowUpDown } from "lucide-react";
import { useTranslations } from "next-intl";

export const MENU_SORT_OPTIONS = [
  "default",
  "nameAsc",
  "nameDesc",
  "priceAsc",
  "priceDesc",
] as const;

export type MenuSort = (typeof MENU_SORT_OPTIONS)[number];

/**
 * Sort dropdown for the menu grid. Writes the `sort` URL param (the server
 * page orders the query) while preserving the active search/category.
 */
const SortSelect = ({ value }: { value: MenuSort }) => {
  const t = useTranslations("menu");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [selected, setSelected] = useState<MenuSort>(value);

  useEffect(() => {
    setSelected(value);
  }, [value]);

  const handleChange = (nextSort: string) => {
    setSelected(nextSort as MenuSort);
    const params = new URLSearchParams(searchParams.toString());

    if (nextSort === "default") {
      params.delete("sort");
    } else {
      params.set("sort", nextSort);
    }

    params.delete("page");

    const queryString = params.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, {
      scroll: false,
    });
  };

  return (
    <div className="relative">
      <label htmlFor="menu-sort" className="sr-only">
        {t("sortAria")}
      </label>
      <ArrowUpDown
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 start-3 my-auto h-4 w-4 text-muted-foreground"
      />
      <select
        id="menu-sort"
        value={selected}
        onChange={(event) => handleChange(event.target.value)}
        aria-label={t("sortAria")}
        className="h-11 w-full appearance-none rounded-xl border border-border bg-white/80 ps-10 pe-4 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
      >
        {MENU_SORT_OPTIONS.map((option) => (
          <option key={option} value={option}>
            {t(`sort.${option}`)}
          </option>
        ))}
      </select>
    </div>
  );
};

export default SortSelect;
