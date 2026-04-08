"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Layers,
  Users,
  ClipboardList,
  BarChart3,
  Building2,
  ShoppingCart,
  X,
} from "lucide-react";
import { useSyncExternalStore } from "react";
import { readUserScopedValue } from "@/lib/userScopedStorage";

interface SidebarProps {
  open?: boolean;
  onClose?: () => void;
}

const STORE_SETTINGS_UPDATED_EVENT = "store-settings-updated";
const AUTH_USER_UPDATED_EVENT = "auth-user-updated";
const FALLBACK_STORE_NAME = "Store";

const getStoreNameSnapshot = () => {
  if (typeof window === "undefined") return "";
  const name = readUserScopedValue<string>("storeName", "");
  return name.trim();
};

const subscribeStoreName = (onStoreChange: () => void) => {
  if (typeof window === "undefined") {
    return () => {};
  }

  window.addEventListener("storage", onStoreChange);
  window.addEventListener(STORE_SETTINGS_UPDATED_EVENT, onStoreChange);
  window.addEventListener(AUTH_USER_UPDATED_EVENT, onStoreChange);
  window.addEventListener("focus", onStoreChange);
  window.addEventListener("pageshow", onStoreChange);

  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(STORE_SETTINGS_UPDATED_EVENT, onStoreChange);
    window.removeEventListener(AUTH_USER_UPDATED_EVENT, onStoreChange);
    window.removeEventListener("focus", onStoreChange);
    window.removeEventListener("pageshow", onStoreChange);
  };
};

export default function Sidebar({ open = true, onClose = () => {} }: SidebarProps) {
  const pathname = usePathname();
  const storeName = useSyncExternalStore(
    subscribeStoreName,
    getStoreNameSnapshot,
    () => ""
  );
  const displayStoreName = storeName || FALLBACK_STORE_NAME;

  const menuItems = [
    { label: "Dashboard", icon: LayoutDashboard, path: "/home" },
    { label: "Products", icon: Package, path: "/home/products" },
    { label: "Categories", icon: Layers, path: "/home/categories" },
    { label: "Customers", icon: Users, path: "/home/customers" },
    { label: "Inventory", icon: ClipboardList, path: "/home/inventory" },
    { label: "Reports", icon: BarChart3, path: "/home/reports" },
    { label: "Store Setup", icon: Building2, path: "/storeSettings" },
  ];

  return (
    <>
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 md:static z-50
          h-dvh md:min-h-screen w-64
          flex flex-col
          bg-slate-50 dark:bg-slate-950
          text-slate-700 dark:text-slate-200
          border-r border-slate-200 dark:border-slate-800
          shadow-sm dark:shadow-none
          transform transition-transform duration-300
          ${open ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0
        `}
      >
        <div className="flex items-center justify-between p-4 md:hidden">
          <h1 className="flex min-w-0 items-center gap-2 text-lg font-bold">
            <ShoppingCart size={18} />
            <span className="truncate" title={displayStoreName}>
              {displayStoreName}
            </span>
          </h1>
          <X className="cursor-pointer" onClick={onClose} />
        </div>
        <div className="mx-4 border-t border-slate-200 dark:border-slate-800 md:hidden" />

        <h1 className="hidden min-w-0 items-center gap-2 p-4 text-xl font-bold md:flex">
          <ShoppingCart size={20} />
          <span className="truncate" title={displayStoreName}>
            {displayStoreName}
          </span>
        </h1>
        <div className="mx-4 hidden border-t border-slate-200 dark:border-slate-800 md:block" />

        <nav className="themed-scrollbar flex-1 space-y-2 overflow-y-auto p-4 pt-5">
          {menuItems.map((item) => {
            const isActive = pathname === item.path;

            return (
              <Link
                key={item.label}
                href={item.path}
                onClick={onClose}
                className={`flex items-center gap-3 rounded-md p-2 hover:bg-slate-200 dark:hover:bg-slate-800 ${
                  isActive ? "bg-blue-600 text-white" : ""
                }`}
              >
                <item.icon size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
