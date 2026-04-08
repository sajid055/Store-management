"use client";

import "./globals.css";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Toaster } from "react-hot-toast";
import { ThemeProvider } from "./providers/themeprovider";
import { ProductsProvider } from "../context/productContext";
import { CategoryProvider } from "../context/categoryContext";
import { CustomerProvider } from "../context/customerContext";
import { UserProvider } from "../context/userContext";
import { getStoredToken } from "@/lib/authStorage";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const isProtectedRoute =
      pathname.startsWith("/home") ||
      pathname.startsWith("/account") ||
      pathname.startsWith("/storeSettings");

    if (!isProtectedRoute) return;

    const token = getStoredToken();
    if (!token) {
      router.replace("/login");
    }
  }, [pathname, router]);

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function () {
  try {
    var theme = localStorage.getItem("theme");
    if (theme !== "dark" && theme !== "light") {
      var prefs = localStorage.getItem("app-preferences");
      if (prefs) {
        var parsed = JSON.parse(prefs);
        if (typeof parsed.darkMode === "boolean") {
          theme = parsed.darkMode ? "dark" : "light";
        }
      }
    }

    if (theme !== "dark" && theme !== "light") {
      theme = "dark";
    }

    var root = document.documentElement;
    root.classList.remove("dark", "light");
    root.classList.add(theme);
  } catch (e) {
    document.documentElement.classList.add("dark");
  }
})();`,
          }}
        />
      </head>
      <body className="min-h-screen bg-background text-foreground">
        <ThemeProvider>
          <ProductsProvider>
            <CategoryProvider>
              <CustomerProvider>
                <UserProvider>
                  {children}
                  <Toaster position="top-right" />
                </UserProvider>
              </CustomerProvider>
            </CategoryProvider>
          </ProductsProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
