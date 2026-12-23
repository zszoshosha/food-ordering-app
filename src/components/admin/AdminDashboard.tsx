"use client";

import { ADMIN_ORDER_STATUS_OPTIONS } from "@/constants/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatCurrency } from "@/lib/formatters";
import { CldUploadButton } from "next-cloudinary";
import Image from "next/image";
import {
  AdminOverview,
  AdminOrderListItem,
  AdminOrderStatus,
  AdminUserListItem,
  PaginatedResult,
} from "@/types/admin";
import { ActionResponse } from "@/types/action-response";
import { ProductWithRelations } from "@/types/Product";
import { adminProductSchema } from "@/validation/admin";
import { useEffect, useMemo, useOptimistic, useState } from "react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { formatNumber } from "@/lib/formatters";
import type { ZodIssue } from "zod";

type DashboardTab = "menuItems" | "users" | "orders";

type ProductFormState = {
  id?: string;
  name: string;
  description: string;
  image: string;
  basePrice: number;
  category: ProductCategoryValue;
  order: number;
  sizes: Array<{ name: ProductSizeValue; price: number }>;
  extras: Array<{ name: ExtraIngredientValue; price: number }>;
};

type ProductFieldName =
  | "name"
  | "description"
  | "image"
  | "basePrice"
  | "order"
  | "category"
  | "sizes"
  | "extras";

type ProductFormErrors = Partial<Record<ProductFieldName, string>>;

type ProductCategoryValue =
  "CLASSIC" | "SPECIALTY" | "VEGETARIAN" | "MEAT" | "SEAFOOD";

type ProductSizeValue = "SMALL" | "MEDIUM" | "LARGE";
type ExtraIngredientValue = "CHEESE" | "BACON" | "MUSHROOMS" | "PEPPERS";

type AdminDashboardProps = {
  locale: string;
};

type ProductOptimisticAction =
  | { type: "remove"; id: string }
  | { type: "upsert"; product: ProductWithRelations };

type OrderOptimisticAction = { id: string; status: AdminOrderStatus };

const PRODUCT_CATEGORY_OPTIONS: Array<{
  value: ProductCategoryValue;
  labelKey: string;
}> = [
  { value: "CLASSIC", labelKey: "categories.classic" },
  { value: "SPECIALTY", labelKey: "categories.specialty" },
  { value: "VEGETARIAN", labelKey: "categories.vegetarian" },
  { value: "MEAT", labelKey: "categories.meat" },
  { value: "SEAFOOD", labelKey: "categories.seafood" },
];

const PRODUCT_SIZE_OPTIONS: Array<{
  value: ProductSizeValue;
  labelKey: string;
}> = [
  { value: "SMALL", labelKey: "sizes.SMALL" },
  { value: "MEDIUM", labelKey: "sizes.MEDIUM" },
  { value: "LARGE", labelKey: "sizes.LARGE" },
];

const EXTRA_INGREDIENT_OPTIONS: Array<{
  value: ExtraIngredientValue;
  labelKey: string;
}> = [
  { value: "CHEESE", labelKey: "extras.CHEESE" },
  { value: "BACON", labelKey: "extras.BACON" },
  { value: "MUSHROOMS", labelKey: "extras.MUSHROOMS" },
  { value: "PEPPERS", labelKey: "extras.PEPPERS" },
];

const USER_ROLE_OPTIONS = [
  { value: "ALL", labelKey: "allRoles" },
  { value: "USER", labelKey: "roleUsers" },
  { value: "DELIVERY", labelKey: "roleDelivery" },
  { value: "ADMIN", labelKey: "roleAdmins" },
] as const;

// Status labels resolve through orders.status.* (see statusLabel below).
const ORDER_STATUS_FILTER_OPTIONS = [
  { value: "ALL" },
  ...ADMIN_ORDER_STATUS_OPTIONS.map((option) => ({
    value: String(option.value),
  })),
] as const;

const ORDER_STATUS_LABEL_KEYS: Record<number, string> = {
  0: "status.pending",
  1: "status.confirmed",
  2: "status.preparing",
  3: "status.outForDelivery",
  4: "status.delivered",
  5: "status.cancelled",
};

const INITIAL_PRODUCT_FORM: ProductFormState = {
  name: "",
  description: "",
  image: "",
  basePrice: 0,
  category: "CLASSIC",
  order: 0,
  sizes: [],
  extras: [],
};

const PRODUCT_FIELD_LABEL_KEYS: Record<ProductFieldName, string> = {
  name: "productName",
  description: "description",
  image: "image",
  basePrice: "basePrice",
  order: "displayOrder",
  category: "category",
  sizes: "sizes",
  extras: "extras",
};

const getAdminFetchErrorMessage = async (
  response: Response,
  fallback: string,
  authErrorMessage: string,
) => {
  try {
    const payload = (await response.json()) as ActionResponse<unknown>;
    if (!payload.success) {
      if (payload.error === "Unauthorized") {
        return authErrorMessage;
      }

      return payload.error || fallback;
    }

    return fallback;
  } catch {
    if (response.status === 401) {
      return authErrorMessage;
    }

    return fallback;
  }
};

/**
 * Production admin dashboard for products, users, and orders.
 */
const AdminDashboard = ({ locale }: AdminDashboardProps) => {
  const t = useTranslations("admin.dashboard");
  const tAdmin = useTranslations("admin");
  const tMenu = useTranslations("menu");
  const tOrders = useTranslations("orders");
  const tCommon = useTranslations("common");
  const statusLabel = (status: number) =>
    ORDER_STATUS_LABEL_KEYS[status]
      ? tOrders(ORDER_STATUS_LABEL_KEYS[status])
      : tOrders("unknownStatus");
  const [activeTab, setActiveTab] = useState<DashboardTab>("menuItems");

  const [products, setProducts] = useState<ProductWithRelations[]>([]);
  const [isProductsLoading, setIsProductsLoading] = useState(false);

  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isSavingProduct, setIsSavingProduct] = useState(false);
  const [productForm, setProductForm] =
    useState<ProductFormState>(INITIAL_PRODUCT_FORM);
  const [productFormErrors, setProductFormErrors] = useState<ProductFormErrors>(
    {},
  );
  const [productFormError, setProductFormError] = useState("");

  const [usersData, setUsersData] = useState<
    PaginatedResult<AdminUserListItem>
  >({
    items: [],
    page: 1,
    pageSize: 10,
    totalItems: 0,
    totalPages: 1,
  });
  const [usersSearch, setUsersSearch] = useState("");
  const [usersRole, setUsersRole] =
    useState<(typeof USER_ROLE_OPTIONS)[number]["value"]>("ALL");
  const [usersPage, setUsersPage] = useState(1);
  const [isUsersLoading, setIsUsersLoading] = useState(false);

  const [ordersData, setOrdersData] = useState<
    PaginatedResult<AdminOrderListItem>
  >({
    items: [],
    page: 1,
    pageSize: 10,
    totalItems: 0,
    totalPages: 1,
  });
  const [ordersSearch, setOrdersSearch] = useState("");
  const [ordersStatus, setOrdersStatus] =
    useState<(typeof ORDER_STATUS_FILTER_OPTIONS)[number]["value"]>("ALL");
  const [ordersPage, setOrdersPage] = useState(1);
  const [isOrdersLoading, setIsOrdersLoading] = useState(false);

  const [overview, setOverview] = useState<AdminOverview>({
    totalRevenue: 0,
    todayRevenue: 0,
    totalOrders: 0,
    pendingOrders: 0,
    activeDeliveryOrders: 0,
    totalUsers: 0,
    deliveryUsers: 0,
    totalProducts: 0,
  });
  const [isOverviewLoading, setIsOverviewLoading] = useState(false);

  const [optimisticProducts, applyProductOptimistic] = useOptimistic(
    products,
    (
      currentProducts: ProductWithRelations[],
      action: ProductOptimisticAction,
    ) => {
      if (action.type === "remove") {
        return currentProducts.filter((item) => item.id !== action.id);
      }

      const index = currentProducts.findIndex(
        (item) => item.id === action.product.id,
      );

      if (index === -1) {
        return [...currentProducts, action.product];
      }

      const next = [...currentProducts];
      next[index] = action.product;
      return next;
    },
  );

  const [optimisticOrders, applyOrderOptimistic] = useOptimistic(
    ordersData.items,
    (currentOrders: AdminOrderListItem[], action: OrderOptimisticAction) =>
      currentOrders.map((item) =>
        item.id === action.id ? { ...item, status: action.status } : item,
      ),
  );

  const tabLabels = useMemo(
    () => ({
      menuItems: tAdmin("tabs.menuItems"),
      users: tAdmin("tabs.users"),
      orders: tAdmin("tabs.orders"),
    }),
    [tAdmin],
  );

  const analyticsBars = useMemo(() => {
    const data = [
      { label: t("revenue"), value: overview.totalRevenue, color: "#f97316" },
      { label: t("orders"), value: overview.totalOrders, color: "#3b82f6" },
      { label: t("users"), value: overview.totalUsers, color: "#10b981" },
      {
        label: t("products"),
        value: overview.totalProducts,
        color: "#ef4444",
      },
    ];

    const maxValue = Math.max(1, ...data.map((item) => item.value));
    return data.map((item) => ({
      ...item,
      percent: (item.value / maxValue) * 100,
    }));
  }, [overview, t]);

  const analyticsTrend = useMemo(() => {
    const base = Math.max(overview.totalRevenue, 1);
    return [0.35, 0.42, 0.39, 0.56, 0.63, 0.58, 0.74, 0.7].map(
      (multiplier, index) => {
        const x = 20 + index * 40;
        const y = 150 - ((base * multiplier) / Math.max(base, 1)) * 110;
        return `${x},${Math.max(18, Math.min(150, y))}`;
      },
    );
  }, [overview.totalRevenue]);

  /**
   * Clears a single product field error after user edits it.
   */
  const clearProductFieldError = (fieldName: ProductFieldName) => {
    setProductFormErrors((current) => {
      if (!current[fieldName]) {
        return current;
      }

      const nextErrors = { ...current };
      delete nextErrors[fieldName];
      return nextErrors;
    });
  };

  /**
   * Converts Zod issues into field-keyed error messages.
   */
  const mapIssuesToErrors = (issues: ZodIssue[]) => {
    return issues.reduce<ProductFormErrors>((accumulator, issue) => {
      const fieldName = issue.path[0] as ProductFieldName | undefined;
      if (!fieldName || accumulator[fieldName]) {
        return accumulator;
      }

      accumulator[fieldName] = issue.message;
      return accumulator;
    }, {});
  };

  /**
   * Builds the payload shape expected by the admin product schema.
   */
  const buildProductPayload = () => ({
    name: productForm.name,
    description: productForm.description,
    image: productForm.image,
    basePrice: productForm.basePrice,
    category: productForm.category,
    order: productForm.order,
    sizes: productForm.sizes,
    extras: productForm.extras,
  });

  /**
   * Loads product records for CRUD operations.
   */
  const fetchProducts = async () => {
    setIsProductsLoading(true);

    try {
      const response = await fetch("/api/admin/products", {
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error(
          await getAdminFetchErrorMessage(
            response,
            t("loadProductsFailed"),
            t("authError"),
          ),
        );
      }

      const result = (await response.json()) as ActionResponse<
        ProductWithRelations[]
      >;
      if (!result.success) {
        throw new Error(result.error);
      }

      setProducts(result.data);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : t("loadProductsFailed");
      toast.error(message);
    } finally {
      setIsProductsLoading(false);
    }
  };

  /**
   * Loads owner-facing KPI summary values.
   */
  const fetchOverview = async () => {
    setIsOverviewLoading(true);

    try {
      const response = await fetch("/api/admin/overview", {
        cache: "no-store",
      });
      if (!response.ok) {
        throw new Error(
          await getAdminFetchErrorMessage(
            response,
            t("loadOverviewFailed"),
            t("authError"),
          ),
        );
      }

      const result = (await response.json()) as ActionResponse<AdminOverview>;
      if (!result.success) {
        throw new Error(result.error);
      }

      setOverview(result.data);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : t("loadOverviewFailed");
      toast.error(message);
    } finally {
      setIsOverviewLoading(false);
    }
  };

  /**
   * Loads paginated users with server-side filtering.
   */
  const fetchUsers = async (params: {
    page: number;
    search: string;
    role: (typeof USER_ROLE_OPTIONS)[number]["value"];
  }) => {
    setIsUsersLoading(true);

    try {
      const query = new URLSearchParams({
        page: String(params.page),
        pageSize: "10",
        search: params.search,
        role: params.role,
      });

      const response = await fetch(`/api/admin/users?${query.toString()}`, {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(
          await getAdminFetchErrorMessage(
            response,
            t("loadUsersFailed"),
            t("authError"),
          ),
        );
      }

      const result = (await response.json()) as ActionResponse<
        PaginatedResult<AdminUserListItem>
      >;
      if (!result.success) {
        throw new Error(result.error);
      }

      setUsersData(result.data);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : t("loadUsersFailed");
      toast.error(message);
    } finally {
      setIsUsersLoading(false);
    }
  };

  /**
   * Loads paginated orders with server-side filtering.
   */
  const fetchOrders = async (params: {
    page: number;
    search: string;
    status: (typeof ORDER_STATUS_FILTER_OPTIONS)[number]["value"];
  }) => {
    setIsOrdersLoading(true);

    try {
      const query = new URLSearchParams({
        page: String(params.page),
        pageSize: "10",
        search: params.search,
        status: params.status,
      });

      const response = await fetch(`/api/admin/orders?${query.toString()}`, {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(
          await getAdminFetchErrorMessage(
            response,
            t("loadOrdersFailed"),
            t("authError"),
          ),
        );
      }

      const result = (await response.json()) as ActionResponse<
        PaginatedResult<AdminOrderListItem>
      >;
      if (!result.success) {
        throw new Error(result.error);
      }

      setOrdersData(result.data);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : t("loadOrdersFailed");
      toast.error(message);
    } finally {
      setIsOrdersLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchOverview();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers({ page: usersPage, search: usersSearch, role: usersRole });
    }, 250);

    return () => clearTimeout(timer);
  }, [usersPage, usersSearch, usersRole]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchOrders({
        page: ordersPage,
        search: ordersSearch,
        status: ordersStatus,
      });
    }, 250);

    return () => clearTimeout(timer);
  }, [ordersPage, ordersSearch, ordersStatus]);

  /**
   * Opens the product modal in create mode.
   */
  const openCreateProductModal = () => {
    setProductForm(INITIAL_PRODUCT_FORM);
    setProductFormErrors({});
    setProductFormError("");
    setIsProductModalOpen(true);
  };

  /**
   * Opens the product modal in edit mode.
   */
  const openEditProductModal = (product: ProductWithRelations) => {
    setProductFormErrors({});
    setProductFormError("");
    setProductForm({
      id: product.id,
      name: product.name,
      description: product.description,
      image: product.image,
      basePrice: Number(product.basePrice),
      category: product.category,
      order: product.order,
      sizes: product.sizes.map((size) => ({
        name: size.name,
        price: Number(size.price),
      })),
      extras: product.extras.map((extra) => ({
        name: extra.name,
        price: Number(extra.price),
      })),
    });
    setIsProductModalOpen(true);
  };

  /**
   * Persists product create/update changes via admin API.
   */
  const submitProduct = async () => {
    setIsSavingProduct(true);

    try {
      const payload = buildProductPayload();
      const parsed = adminProductSchema.safeParse(payload);

      if (!parsed.success) {
        const fieldErrors = mapIssuesToErrors(parsed.error.issues);
        setProductFormErrors(fieldErrors);
        setProductFormError(t("fixFields"));
        return;
      }

      const isEditing = Boolean(productForm.id);
      const endpoint = isEditing
        ? `/api/admin/products?id=${productForm.id}`
        : "/api/admin/products";

      const submitPromise = fetch(endpoint, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...payload,
          locale,
        }),
      });

      toast.promise(submitPromise, {
        loading: isEditing ? t("updatingProduct") : t("creatingProduct"),
        success: isEditing ? t("productUpdated") : t("productCreated"),
        error: isEditing ? t("updateProductFailed") : t("createProductFailed"),
      });

      const response = await submitPromise;
      const result =
        (await response.json()) as ActionResponse<ProductWithRelations>;

      if (!response.ok) {
        if (!result.success && result.validationErrors) {
          const nextErrors = Object.entries(
            result.validationErrors,
          ).reduce<ProductFormErrors>((accumulator, [fieldName, messages]) => {
            if (messages?.length) {
              accumulator[fieldName as ProductFieldName] = messages[0];
            }

            return accumulator;
          }, {});

          setProductFormErrors(nextErrors);
          setProductFormError(result.error || t("fixFields"));
          return;
        }

        if (!result.success) {
          throw new Error(result.error || t("saveProductFailed"));
        }

        throw new Error(t("saveProductFailed"));
      }

      if (result.success) {
        applyProductOptimistic({ type: "upsert", product: result.data });
      }

      setIsProductModalOpen(false);
      setProductFormErrors({});
      setProductFormError("");
      await fetchProducts();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : t("saveProductFailed");
      setProductFormError(message);
      toast.error(message);
    } finally {
      setIsSavingProduct(false);
    }
  };

  /**
   * Deletes a product and refreshes the products list.
   */
  const removeProduct = async (productId: string) => {
    applyProductOptimistic({ type: "remove", id: productId });

    try {
      const deletePromise = fetch(`/api/admin/products?id=${productId}`, {
        method: "DELETE",
      });

      toast.promise(deletePromise, {
        loading: t("deletingProduct"),
        success: t("productDeleted"),
        error: t("deleteProductFailed"),
      });

      const response = await deletePromise;

      const payload = (await response.json()) as ActionResponse<{
        deleted: true;
      }>;

      if (!response.ok) {
        if (!payload.success) {
          throw new Error(payload.error || t("deleteProductFailed"));
        }

        throw new Error(t("deleteProductFailed"));
      }

      setProducts((prev) => prev.filter((item) => item.id !== productId));
    } catch (error) {
      await fetchProducts();
      const message =
        error instanceof Error ? error.message : t("deleteProductFailed");
      toast.error(message);
    }
  };

  /**
   * Updates order status and applies optimistic row update.
   */
  const updateOrderStatus = async (
    orderId: string,
    status: AdminOrderStatus,
  ) => {
    const previousItems = ordersData.items;
    applyOrderOptimistic({ id: orderId, status });

    try {
      const updatePromise = fetch("/api/admin/orders", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ orderId, status }),
      });

      toast.promise(updatePromise, {
        loading: t("updatingOrderStatus"),
        success: t("orderStatusUpdated"),
        error: t("updateOrderStatusFailed"),
      });

      const response = await updatePromise;

      const payload = (await response.json()) as ActionResponse<{
        id: string;
        status: AdminOrderStatus;
        updatedAt: string;
      }>;

      if (!response.ok) {
        if (!payload.success) {
          throw new Error(payload.error || t("updateOrderStatusFailed"));
        }

        throw new Error(t("updateOrderStatusFailed"));
      }

      if (
        payload.success &&
        typeof payload.data.status === "number" &&
        payload.data.status in AdminOrderStatus
      ) {
        const nextStatus = payload.data.status as AdminOrderStatus;
        setOrdersData((prev) => ({
          ...prev,
          items: prev.items.map((item) =>
            item.id === payload.data.id
              ? { ...item, status: nextStatus }
              : item,
          ),
        }));
      }
    } catch (error) {
      setOrdersData((prev) => ({ ...prev, items: previousItems }));
      const message =
        error instanceof Error ? error.message : t("updateOrderStatusFailed");
      toast.error(message);
    }
  };

  return (
    <section className="mt-8 rounded-3xl border bg-card p-6 shadow-sm md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-foreground">{t("console")}</h2>
        <p className="text-sm text-muted-foreground">{t("consoleSubtitle")}</p>
      </div>

      <div className="mt-6 flex flex-wrap gap-2 border-b pb-4">
        <Button
          variant={activeTab === "menuItems" ? "default" : "outline"}
          onClick={() => setActiveTab("menuItems")}
        >
          {tabLabels.menuItems}
        </Button>
        <Button
          variant={activeTab === "users" ? "default" : "outline"}
          onClick={() => setActiveTab("users")}
        >
          {tabLabels.users}
        </Button>
        <Button
          variant={activeTab === "orders" ? "default" : "outline"}
          onClick={() => setActiveTab("orders")}
        >
          {tabLabels.orders}
        </Button>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border bg-background p-4">
          <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
            {t("totalRevenue")}
          </p>
          <p className="mt-2 text-2xl font-semibold">
            {isOverviewLoading
              ? "..."
              : formatCurrency(overview.totalRevenue, locale)}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {t("today", {
              amount: isOverviewLoading
                ? "..."
                : formatCurrency(overview.todayRevenue, locale),
            })}
          </p>
        </div>

        <div className="rounded-2xl border bg-background p-4">
          <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
            {t("orders")}
          </p>
          <p className="mt-2 text-2xl font-semibold">
            {isOverviewLoading ? "..." : overview.totalOrders}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {t("pending", {
              count: isOverviewLoading
                ? "..."
                : formatNumber(overview.pendingOrders, locale),
            })}
          </p>
        </div>

        <div className="rounded-2xl border bg-background p-4">
          <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
            {t("deliveryOps")}
          </p>
          <p className="mt-2 text-2xl font-semibold">
            {isOverviewLoading ? "..." : overview.activeDeliveryOrders}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {t("deliveryUsers", {
              count: isOverviewLoading
                ? "..."
                : formatNumber(overview.deliveryUsers, locale),
            })}
          </p>
        </div>

        <div className="rounded-2xl border bg-background p-4">
          <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
            {t("catalogUsers")}
          </p>
          <p className="mt-2 text-2xl font-semibold">
            {isOverviewLoading ? "..." : overview.totalProducts}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {t("usersCount", {
              count: isOverviewLoading
                ? "..."
                : formatNumber(overview.totalUsers, locale),
            })}
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-2xl border bg-background p-4">
          <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
            {t("revenueTrend")}
          </p>
          <svg viewBox="0 0 320 170" className="mt-3 h-44 w-full">
            <polyline
              points={analyticsTrend.join(" ")}
              fill="none"
              stroke="#f97316"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <line
              x1="20"
              y1="150"
              x2="300"
              y2="150"
              stroke="hsl(var(--border))"
              strokeWidth="1"
            />
          </svg>
        </div>

        <div className="rounded-2xl border bg-background p-4">
          <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
            {t("snapshotMix")}
          </p>
          <svg viewBox="0 0 280 150" className="mt-4 h-40 w-full">
            {analyticsBars.map((metric, index) => {
              const y = 10 + index * 34;
              const width = Math.max(8, metric.percent * 2.2);
              return (
                <g key={metric.label}>
                  <text
                    x="0"
                    y={y + 8}
                    fill="hsl(var(--muted-foreground))"
                    fontSize="11"
                  >
                    {metric.label}
                  </text>
                  <rect
                    x="80"
                    y={y}
                    width="180"
                    height="10"
                    rx="5"
                    fill="hsl(var(--muted))"
                  />
                  <rect
                    x="80"
                    y={y}
                    width={width}
                    height="10"
                    rx="5"
                    fill={metric.color}
                  />
                  <text
                    x="266"
                    y={y + 8}
                    textAnchor="end"
                    fill="hsl(var(--muted-foreground))"
                    fontSize="11"
                  >
                    {formatNumber(Math.round(metric.value), locale)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {activeTab === "menuItems" && (
        <div className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-semibold">{t("products")}</h3>
            <Button onClick={openCreateProductModal}>{t("addProduct")}</Button>
          </div>

          {isProductsLoading ? (
            <p className="text-sm text-muted-foreground">
              {t("loadingProducts")}
            </p>
          ) : (
            <div className="overflow-x-auto rounded-xl border">
              <table className="min-w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-3 py-2 text-start">{t("name")}</th>
                    <th className="px-3 py-2 text-start">{t("category")}</th>
                    <th className="px-3 py-2 text-start">{t("basePrice")}</th>
                    <th className="px-3 py-2 text-start">{t("sort")}</th>
                    <th className="px-3 py-2 text-start">{t("actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {optimisticProducts.map((product) => (
                    <tr key={product.id} className="border-t">
                      <td className="px-3 py-2">{product.name}</td>
                      <td className="px-3 py-2">
                        {tMenu.has(
                          `categories.${String(product.category).toLowerCase()}`,
                        )
                          ? tMenu(
                              `categories.${String(product.category).toLowerCase()}`,
                            )
                          : product.category}
                      </td>
                      <td className="px-3 py-2">
                        {formatCurrency(Number(product.basePrice), locale)}
                      </td>
                      <td className="px-3 py-2">{product.order}</td>
                      <td className="px-3 py-2">
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditProductModal(product)}
                          >
                            {t("edit")}
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => {
                              if (confirm(t("confirmDelete"))) {
                                removeProduct(product.id);
                              }
                            }}
                          >
                            {t("delete")}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === "users" && (
        <div className="mt-6 space-y-4">
          <div className="flex flex-wrap gap-3">
            <Input
              placeholder={t("searchUsers")}
              value={usersSearch}
              onChange={(event) => {
                setUsersPage(1);
                setUsersSearch(event.target.value);
              }}
              className="max-w-sm"
            />
            <select
              title={t("filterRole")}
              aria-label={t("filterRole")}
              value={usersRole}
              onChange={(event) => {
                setUsersPage(1);
                setUsersRole(
                  event.target
                    .value as (typeof USER_ROLE_OPTIONS)[number]["value"],
                );
              }}
              className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              {USER_ROLE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {t(option.labelKey)}
                </option>
              ))}
            </select>
          </div>

          {isUsersLoading ? (
            <p className="text-sm text-muted-foreground">{t("loadingUsers")}</p>
          ) : (
            <div className="overflow-x-auto rounded-xl border">
              <table className="min-w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-3 py-2 text-start">{t("name")}</th>
                    <th className="px-3 py-2 text-start">{t("email")}</th>
                    <th className="px-3 py-2 text-start">{t("role")}</th>
                    <th className="px-3 py-2 text-start">{t("orders")}</th>
                  </tr>
                </thead>
                <tbody>
                  {usersData.items.map((user) => (
                    <tr key={user.id} className="border-t">
                      <td className="px-3 py-2">{user.name}</td>
                      <td className="px-3 py-2">{user.email}</td>
                      <td className="px-3 py-2">{user.role}</td>
                      <td className="px-3 py-2">{user.ordersCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              {t("pageUsers", {
                page: formatNumber(usersData.page, locale),
                total: formatNumber(usersData.totalPages, locale),
                count: formatNumber(usersData.totalItems, locale),
              })}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={usersData.page <= 1}
                onClick={() => setUsersPage((prev) => Math.max(1, prev - 1))}
              >
                {tCommon("previous")}
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={usersData.page >= usersData.totalPages}
                onClick={() =>
                  setUsersPage((prev) =>
                    Math.min(usersData.totalPages, prev + 1),
                  )
                }
              >
                {tCommon("next")}
              </Button>
            </div>
          </div>
        </div>
      )}

      {activeTab === "orders" && (
        <div className="mt-6 space-y-4">
          <div className="flex flex-wrap gap-3">
            <Input
              placeholder={t("searchOrders")}
              value={ordersSearch}
              onChange={(event) => {
                setOrdersPage(1);
                setOrdersSearch(event.target.value);
              }}
              className="max-w-sm"
            />
            <select
              title={t("filterStatus")}
              aria-label={t("filterStatus")}
              value={ordersStatus}
              onChange={(event) => {
                setOrdersPage(1);
                setOrdersStatus(
                  event.target
                    .value as (typeof ORDER_STATUS_FILTER_OPTIONS)[number]["value"],
                );
              }}
              className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              {ORDER_STATUS_FILTER_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.value === "ALL"
                    ? t("allStatuses")
                    : statusLabel(Number(option.value))}
                </option>
              ))}
            </select>
          </div>

          {isOrdersLoading ? (
            <p className="text-sm text-muted-foreground">
              {t("loadingOrders")}
            </p>
          ) : (
            <div className="overflow-x-auto rounded-xl border">
              <table className="min-w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-3 py-2 text-start">{t("orderId")}</th>
                    <th className="px-3 py-2 text-start">{t("customer")}</th>
                    <th className="px-3 py-2 text-start">{t("address")}</th>
                    <th className="px-3 py-2 text-start">{t("items")}</th>
                    <th className="px-3 py-2 text-start">{t("total")}</th>
                    <th className="px-3 py-2 text-start">{t("status")}</th>
                  </tr>
                </thead>
                <tbody>
                  {optimisticOrders.map((order) => (
                    <tr key={order.id} className="border-t">
                      <td className="px-3 py-2">{order.id.slice(0, 8)}</td>
                      <td className="px-3 py-2">
                        <div>{order.userName}</div>
                        <div className="text-xs text-muted-foreground">
                          {order.userEmail}
                        </div>
                      </td>
                      <td className="px-3 py-2">{order.address}</td>
                      <td className="px-3 py-2">{order.itemsCount}</td>
                      <td className="px-3 py-2">
                        {formatCurrency(order.total, locale)}
                      </td>
                      <td className="px-3 py-2">
                        <select
                          title={t("updateStatus")}
                          aria-label={t("updateStatus")}
                          value={String(order.status)}
                          onChange={(event) => {
                            const nextStatus = Number.parseInt(
                              event.target.value,
                              10,
                            );
                            updateOrderStatus(
                              order.id,
                              nextStatus as AdminOrderStatus,
                            );
                          }}
                          className="h-9 rounded-md border border-input bg-background px-2 text-sm"
                        >
                          {ADMIN_ORDER_STATUS_OPTIONS.map((option) => (
                            <option
                              key={`${order.id}-${option.value}`}
                              value={option.value}
                            >
                              {statusLabel(option.value)}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              {t("pageOrders", {
                page: formatNumber(ordersData.page, locale),
                total: formatNumber(ordersData.totalPages, locale),
                count: formatNumber(ordersData.totalItems, locale),
              })}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={ordersData.page <= 1}
                onClick={() => setOrdersPage((prev) => Math.max(1, prev - 1))}
              >
                {tCommon("previous")}
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={ordersData.page >= ordersData.totalPages}
                onClick={() =>
                  setOrdersPage((prev) =>
                    Math.min(ordersData.totalPages, prev + 1),
                  )
                }
              >
                {tCommon("next")}
              </Button>
            </div>
          </div>
        </div>
      )}

      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 p-4">
          <div className="mx-auto mt-6 max-h-[92vh] max-w-2xl overflow-y-auto rounded-2xl border bg-background p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xl font-semibold">
                {productForm.id ? t("editProduct") : t("createProduct")}
              </h3>
              <Button
                variant="ghost"
                onClick={() => setIsProductModalOpen(false)}
              >
                {tCommon("close")}
              </Button>
            </div>

            <div className="grid gap-3">
              {productFormError ? (
                <div className="rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                  {productFormError}
                </div>
              ) : null}

              <div className="space-y-2">
                <Label htmlFor="product-name">
                  {t(PRODUCT_FIELD_LABEL_KEYS.name)}
                </Label>
                <Input
                  id="product-name"
                  value={productForm.name}
                  onChange={(event) => {
                    clearProductFieldError("name");
                    setProductForm((prev) => ({
                      ...prev,
                      name: event.target.value,
                    }));
                  }}
                  placeholder={t("productNamePlaceholder")}
                />
                {productFormErrors.name ? (
                  <p className="text-sm text-destructive">
                    {productFormErrors.name}
                  </p>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="product-description">
                  {t(PRODUCT_FIELD_LABEL_KEYS.description)}
                </Label>
                <textarea
                  id="product-description"
                  value={productForm.description}
                  onChange={(event) => {
                    clearProductFieldError("description");
                    setProductForm((prev) => ({
                      ...prev,
                      description: event.target.value,
                    }));
                  }}
                  placeholder={t("description")}
                  className="min-h-24 rounded-md border border-input bg-background px-3 py-2 text-sm"
                />
                {productFormErrors.description ? (
                  <p className="text-sm text-destructive">
                    {productFormErrors.description}
                  </p>
                ) : null}
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="product-base-price">
                    {t(PRODUCT_FIELD_LABEL_KEYS.basePrice)}
                  </Label>
                  <Input
                    id="product-base-price"
                    type="number"
                    value={productForm.basePrice}
                    onChange={(event) => {
                      clearProductFieldError("basePrice");
                      setProductForm((prev) => ({
                        ...prev,
                        basePrice: Number.parseFloat(event.target.value || "0"),
                      }));
                    }}
                    placeholder={t("basePricePlaceholder")}
                    min={0}
                  />
                  {productFormErrors.basePrice ? (
                    <p className="text-sm text-destructive">
                      {productFormErrors.basePrice}
                    </p>
                  ) : null}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="product-display-order">
                    {t(PRODUCT_FIELD_LABEL_KEYS.order)}
                  </Label>
                  <Input
                    id="product-display-order"
                    type="number"
                    value={productForm.order}
                    onChange={(event) => {
                      clearProductFieldError("order");
                      setProductForm((prev) => ({
                        ...prev,
                        order: Number.parseInt(event.target.value || "0", 10),
                      }));
                    }}
                    placeholder={t("sortPlaceholder")}
                    min={0}
                  />
                  {productFormErrors.order ? (
                    <p className="text-sm text-destructive">
                      {productFormErrors.order}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="product-category">
                  {t(PRODUCT_FIELD_LABEL_KEYS.category)}
                </Label>
                <select
                  id="product-category"
                  title={t("selectCategory")}
                  aria-label={t("selectCategory")}
                  value={productForm.category}
                  onChange={(event) => {
                    clearProductFieldError("category");
                    setProductForm((prev) => ({
                      ...prev,
                      category: event.target.value as ProductCategoryValue,
                    }));
                  }}
                  className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  {PRODUCT_CATEGORY_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {tMenu(option.labelKey)}
                    </option>
                  ))}
                </select>
                {productFormErrors.category ? (
                  <p className="text-sm text-destructive">
                    {productFormErrors.category}
                  </p>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="product-image-url">{t("imageUrl")}</Label>
                <div className="grid gap-2">
                  <input type="hidden" name="image" value={productForm.image} />
                  <Input
                    id="product-image-url"
                    value={productForm.image}
                    readOnly
                    placeholder={t("imageUrl")}
                  />
                  <CldUploadButton
                    uploadPreset={
                      process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET
                    }
                    options={{ multiple: false }}
                    onSuccess={(result) => {
                      const secureUrl =
                        typeof result.info === "object" &&
                        result.info !== null &&
                        "secure_url" in result.info
                          ? String(result.info.secure_url ?? "")
                          : "";

                      if (!secureUrl) {
                        toast.error(t("imageUploadFailed"));
                        return;
                      }

                      clearProductFieldError("image");
                      setProductForm((prev) => ({ ...prev, image: secureUrl }));
                      toast.success(t("imageUploaded"));
                    }}
                    onError={() => {
                      toast.error(t("imageUploadFailed"));
                    }}
                    className="w-fit rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
                  >
                    {t("uploadImage")}
                  </CldUploadButton>
                  {productForm.image ? (
                    <Image
                      src={productForm.image}
                      alt={t("productPreview")}
                      width={64}
                      height={64}
                      className="h-16 w-16 rounded-md border object-cover"
                    />
                  ) : null}
                </div>
                {productFormErrors.image ? (
                  <p className="text-sm text-destructive">
                    {productFormErrors.image}
                  </p>
                ) : null}
              </div>

              <div className="rounded-xl border p-3">
                <div className="mb-2 flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold">{t("sizes")}</h4>
                    {productFormErrors.sizes ? (
                      <p className="text-sm text-destructive">
                        {productFormErrors.sizes}
                      </p>
                    ) : null}
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      clearProductFieldError("sizes");
                      setProductForm((prev) => ({
                        ...prev,
                        sizes: [...prev.sizes, { name: "SMALL", price: 0 }],
                      }));
                    }}
                  >
                    {t("addSize")}
                  </Button>
                </div>
                <div className="space-y-2">
                  {productForm.sizes.map((size, index) => (
                    <div
                      key={`size-${index}`}
                      className="grid gap-2 md:grid-cols-[1fr_1fr_auto]"
                    >
                      <div className="space-y-2">
                        <Label>{t("size")}</Label>
                        <select
                          title={t("selectSize")}
                          aria-label={t("selectSize")}
                          value={size.name}
                          onChange={(event) => {
                            clearProductFieldError("sizes");
                            setProductForm((prev) => ({
                              ...prev,
                              sizes: prev.sizes.map((entry, entryIndex) =>
                                entryIndex === index
                                  ? {
                                      ...entry,
                                      name: event.target
                                        .value as ProductSizeValue,
                                    }
                                  : entry,
                              ),
                            }));
                          }}
                          className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                        >
                          {PRODUCT_SIZE_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                              {tMenu(option.labelKey)}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <Label>{t("additionalPrice")}</Label>
                        <Input
                          type="number"
                          min={0}
                          value={size.price}
                          onChange={(event) => {
                            clearProductFieldError("sizes");
                            setProductForm((prev) => ({
                              ...prev,
                              sizes: prev.sizes.map((entry, entryIndex) =>
                                entryIndex === index
                                  ? {
                                      ...entry,
                                      price: Number.parseFloat(
                                        event.target.value || "0",
                                      ),
                                    }
                                  : entry,
                              ),
                            }));
                          }}
                          placeholder={t("extraPricePlaceholder")}
                        />
                      </div>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => {
                          clearProductFieldError("sizes");
                          setProductForm((prev) => ({
                            ...prev,
                            sizes: prev.sizes.filter(
                              (_, entryIndex) => entryIndex !== index,
                            ),
                          }));
                        }}
                      >
                        {t("remove")}
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border p-3">
                <div className="mb-2 flex items-center justify-between">
                  <div>
                    <h4 className="font-semibold">{t("extras")}</h4>
                    {productFormErrors.extras ? (
                      <p className="text-sm text-destructive">
                        {productFormErrors.extras}
                      </p>
                    ) : null}
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      clearProductFieldError("extras");
                      setProductForm((prev) => ({
                        ...prev,
                        extras: [...prev.extras, { name: "CHEESE", price: 0 }],
                      }));
                    }}
                  >
                    {t("addExtra")}
                  </Button>
                </div>
                <div className="space-y-2">
                  {productForm.extras.map((extra, index) => (
                    <div
                      key={`extra-${index}`}
                      className="grid gap-2 md:grid-cols-[1fr_1fr_auto]"
                    >
                      <div className="space-y-2">
                        <Label>{t("extraIngredient")}</Label>
                        <select
                          title={t("selectExtra")}
                          aria-label={t("selectExtra")}
                          value={extra.name}
                          onChange={(event) => {
                            clearProductFieldError("extras");
                            setProductForm((prev) => ({
                              ...prev,
                              extras: prev.extras.map((entry, entryIndex) =>
                                entryIndex === index
                                  ? {
                                      ...entry,
                                      name: event.target
                                        .value as ExtraIngredientValue,
                                    }
                                  : entry,
                              ),
                            }));
                          }}
                          className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                        >
                          {EXTRA_INGREDIENT_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                              {tMenu(option.labelKey)}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <Label>{t("additionalPrice")}</Label>
                        <Input
                          type="number"
                          min={0}
                          value={extra.price}
                          onChange={(event) => {
                            clearProductFieldError("extras");
                            setProductForm((prev) => ({
                              ...prev,
                              extras: prev.extras.map((entry, entryIndex) =>
                                entryIndex === index
                                  ? {
                                      ...entry,
                                      price: Number.parseFloat(
                                        event.target.value || "0",
                                      ),
                                    }
                                  : entry,
                              ),
                            }));
                          }}
                          placeholder={t("extraPricePlaceholder")}
                        />
                      </div>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => {
                          clearProductFieldError("extras");
                          setProductForm((prev) => ({
                            ...prev,
                            extras: prev.extras.filter(
                              (_, entryIndex) => entryIndex !== index,
                            ),
                          }));
                        }}
                      >
                        {t("remove")}
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-2 flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setIsProductModalOpen(false)}
                >
                  {t("cancel")}
                </Button>
                <Button onClick={submitProduct} disabled={isSavingProduct}>
                  {isSavingProduct ? t("saving") : t("saveProduct")}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default AdminDashboard;
