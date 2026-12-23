"use client";

import { FormEvent, useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Loader2, Search, X } from "lucide-react";
import { useTranslations } from "next-intl";

type SearchBarProps = {
  placeholder?: string;
  ariaLabel?: string;
};

/**
 * Instant menu search: typing updates the `search` URL param after a short
 * debounce (the server page re-renders with matching items), Enter applies
 * immediately, and the clear button resets the search while keeping the
 * active category/sort filters. No page reload, scroll position is kept.
 */
const SearchBar = ({ placeholder, ariaLabel }: SearchBarProps) => {
  const t = useTranslations("menu");
  const resolvedPlaceholder = placeholder ?? t("searchPlaceholder");
  const resolvedAriaLabel = ariaLabel ?? t("searchProducts");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentSearch = searchParams.get("search") ?? "";
  const [value, setValue] = useState(currentSearch);
  const [isPending, startTransition] = useTransition();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Last value we pushed to the URL, so syncing from the URL never
  // overwrites characters typed while a navigation is in flight.
  const lastPushedRef = useRef(currentSearch);
  const latestUrlRef = useRef({ pathname, searchParams });
  latestUrlRef.current = { pathname, searchParams };

  useEffect(() => {
    if (currentSearch !== lastPushedRef.current) {
      lastPushedRef.current = currentSearch;
      setValue(currentSearch);
    }
  }, [currentSearch]);

  useEffect(
    () => () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    },
    [],
  );

  const pushSearch = (nextValue: string) => {
    const { pathname: latestPathname, searchParams: latestParams } =
      latestUrlRef.current;
    const params = new URLSearchParams(latestParams.toString());
    const trimmedValue = nextValue.trim();
    lastPushedRef.current = trimmedValue;

    if (trimmedValue) {
      params.set("search", trimmedValue);
    } else {
      params.delete("search");
    }

    params.delete("page");

    const queryString = params.toString();
    startTransition(() => {
      router.replace(queryString ? `${latestPathname}?${queryString}` : latestPathname, {
        scroll: false,
      });
    });
  };

  const handleChange = (nextValue: string) => {
    setValue(nextValue);
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => pushSearch(nextValue), 350);
  };

  const handleClear = () => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    setValue("");
    pushSearch("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    pushSearch(value);
  };

  return (
    <form onSubmit={handleSubmit} role="search" className="w-full">
      <label htmlFor="menu-search" className="sr-only">
        {resolvedAriaLabel}
      </label>
      <div className="relative">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-muted-foreground"
        >
          {isPending ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <Search className="h-5 w-5" />
          )}
        </span>
        <input
          id="menu-search"
          type="search"
          value={value}
          onChange={(event) => handleChange(event.target.value)}
          placeholder={resolvedPlaceholder}
          aria-label={resolvedAriaLabel}
          autoComplete="off"
          className="h-11 w-full rounded-xl border border-border bg-white/80 ps-11 pe-11 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 [&::-webkit-search-cancel-button]:hidden"
        />
        {value ? (
          <button
            type="button"
            onClick={handleClear}
            className="absolute inset-y-0 end-2 my-auto inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-muted hover:text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
            aria-label={t("clearSearch")}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>
      <span aria-live="polite" className="sr-only">
        {isPending ? t("searching") : ""}
      </span>
    </form>
  );
};

export default SearchBar;
