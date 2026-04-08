"use client";

import { useSyncExternalStore } from "react";
import { Menu, LogOut, Settings, User } from "lucide-react";
import { useRouter, usePathname } from "next/navigation";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  AUTH_USER_UPDATED_EVENT,
  clearAuthSession,
  getStoredUserRaw,
} from "@/lib/authStorage";

interface UserType {
  email: string;
  name?: string;
}

let lastUserRaw: string | null = null;
let lastUserSnapshot: UserType | null = null;

const getUserSnapshot = () => {
  if (typeof window === "undefined") return null;
  const raw = getStoredUserRaw();
  if (!raw) return null;

  if (raw === lastUserRaw) {
    return lastUserSnapshot;
  }

  try {
    const parsed = JSON.parse(raw) as UserType;
    lastUserRaw = raw;
    lastUserSnapshot = parsed;
    return parsed;
  } catch {
    lastUserRaw = null;
    lastUserSnapshot = null;
    return null;
  }
};

const subscribeUser = (onStoreChange: () => void) => {
  if (typeof window === "undefined") {
    return () => {};
  }

  window.addEventListener("storage", onStoreChange);
  window.addEventListener(AUTH_USER_UPDATED_EVENT, onStoreChange);
  window.addEventListener("focus", onStoreChange);

  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(AUTH_USER_UPDATED_EVENT, onStoreChange);
    window.removeEventListener("focus", onStoreChange);
  };
};

export default function Navbar({
  onMenuClick = () => {},
}: {
  onMenuClick?: () => void;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useSyncExternalStore(subscribeUser, getUserSnapshot, () => null);

  const getInitials = (name?: string, email?: string) => {
    if (name?.trim()) return name.slice(0, 2).toUpperCase();
    if (email?.trim()) return email.slice(0, 2).toUpperCase();
    return "U";
  };

  const handleLogout = () => {
    clearAuthSession();
    window.dispatchEvent(new CustomEvent(AUTH_USER_UPDATED_EVENT));
    router.replace("/login");
  };

  const getPageTitle = () => {
    if (pathname?.includes("/home/products")) return "Products";
    if (pathname?.includes("/home/categories")) return "Categories";
    if (pathname?.includes("/home/customers")) return "Customers";
    if (pathname?.includes("/home/inventory")) return "Inventory";
    if (pathname?.includes("/home/reports")) return "Reports";
    if (pathname?.includes("/home/settings")) return "Settings";
    if (pathname?.includes("/account")) return "Account";
    if (pathname?.includes("/storeSettings")) return "Store Settings";
    return "Dashboard";
  };

  return (
    <header className="h-16 bg-slate-900 border-b border-slate-800 px-4 flex items-center justify-between">
      <div className="flex min-w-0 items-center gap-3">
        <Menu
          className="shrink-0 md:hidden cursor-pointer text-white"
          onClick={onMenuClick}
        />
        <h2 className="truncate text-base font-semibold text-white sm:text-lg">
          {getPageTitle()}
        </h2>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Avatar className="cursor-pointer">
            <AvatarFallback className="bg-slate-700 text-white font-semibold">
              {getInitials(user?.name, user?.email)}
            </AvatarFallback>
          </Avatar>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end">
          <DropdownMenuItem
            onSelect={() => router.push("/account")}
            className="cursor-pointer"
          >
            <User className="mr-2 h-4 w-4" />
            Account
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onSelect={() => router.push("/home/settings")}
            className="cursor-pointer"
          >
            <Settings className="mr-2 h-4 w-4" />
            Settings
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onSelect={handleLogout}
            className="text-red-500 focus:text-red-500 cursor-pointer"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
