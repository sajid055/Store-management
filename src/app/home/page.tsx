"use client";

import { useContext, useMemo, useSyncExternalStore, type ComponentType } from "react";
import Link from "next/link";
import { useProducts, type Product } from "@/context/productContext";
import { useCategories, type Category } from "@/context/categoryContext";
import { useCustomers, type Customer } from "@/context/customerContext";
import { ThemeContext } from "@/app/providers/themeprovider";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { Package, Layers, Users, Bell } from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
} from "recharts";

const EMPTY_PRODUCTS: Product[] = [];
const EMPTY_CATEGORIES: Category[] = [];
const EMPTY_CUSTOMERS: Customer[] = [];

export default function DashboardPage() {
  const { theme } = useContext(ThemeContext);
  const { products } = useProducts();
  const { categories } = useCategories();
  const { customers } = useCustomers();
  const isHydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
  const chartsReady = isHydrated;
  const safeProducts = isHydrated ? products : EMPTY_PRODUCTS;
  const safeCategories = isHydrated ? categories : EMPTY_CATEGORIES;
  const safeCustomers = isHydrated ? customers : EMPTY_CUSTOMERS;
  const axisColor = theme === "dark" ? "#ffffff" : "#111827";

  /* ===========================
       TOP 5 PRODUCTS
  ============================ */
  const topProducts = useMemo(() => {
    return [...safeProducts]
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5)
      .map((p) => ({ name: p.name || "Unnamed", value: p.quantity }));
  }, [safeProducts]);

  /* ===========================
       PURCHASE & SALES DATA
  ============================ */
  const ordersData = useMemo(() => {
    const totalQty = safeProducts.reduce((sum, p) => sum + p.quantity, 0);
    return [
      { month: "Jan", purchase: totalQty * 0.5, sales: totalQty * 0.3 },
      { month: "Feb", purchase: totalQty * 0.7, sales: totalQty * 0.45 },
      { month: "Mar", purchase: totalQty * 0.6, sales: totalQty * 0.35 },
      { month: "Apr", purchase: totalQty * 0.9, sales: totalQty * 0.55 },
      { month: "May", purchase: totalQty * 0.8, sales: totalQty * 0.4 },
    ];
  }, [safeProducts]);

  return (
    <div className="space-y-4 md:space-y-6">
      {/* STAT CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-4">
        <StatCard
          title="Products"
          value={safeProducts.length}
          icon={Package}
          color="bg-blue-600"
          href="/home/products"
        />
        <StatCard
          title="Categories"
          value={safeCategories.length}
          icon={Layers}
          color="bg-orange-500"
          href="/home/categories"
        />
        <StatCard
          title="Customers"
          value={safeCustomers.length}
          icon={Users}
          color="bg-green-600"
          href="/home/customers"
        />
        <StatCard title="Alerts" value="56" icon={Bell} color="bg-red-600" />
      </div>

      {/* CHARTS */}
      <div className="grid grid-cols-1 gap-4 md:gap-6 lg:grid-cols-2">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Top 5 Products</CardTitle>
          </CardHeader>
          <CardContent className="h-[260px] sm:h-[300px]">
            {chartsReady ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topProducts}>
                  <XAxis dataKey="name" stroke={axisColor} />
                  <YAxis stroke={axisColor} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full" />
            )}
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Purchase & Sales Orders</CardTitle>
          </CardHeader>
          <CardContent className="h-[260px] sm:h-[300px]">
            {chartsReady ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={ordersData}>
                  <XAxis dataKey="month" stroke={axisColor} />
                  <YAxis stroke={axisColor} />
                  <Tooltip />
                  <Legend />
                  <Line dataKey="purchase" stroke="#22c55e" />
                  <Line dataKey="sales" stroke="#ef4444" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full" />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

/* ===========================
       STAT CARD COMPONENT
=========================== */
function StatCard({
  title,
  value,
  icon: Icon,
  color,
  href,
}: {
  title: string;
  value: number | string;
  icon: ComponentType<{ size?: number }>;
  color: string;
  href?: string;
}) {
  const cardContent = (
    <Card
      className={`${color} border-none ${
        href
          ? "cursor-pointer transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-lg focus-within:ring-2 focus-within:ring-white/70"
          : ""
      }`}
    >
      <CardContent className="flex items-center justify-between gap-3 p-4 sm:p-6">
        <div>
          <p className="text-xs opacity-80 sm:text-sm">{title}</p>
          <h2 className="text-2xl font-bold sm:text-3xl">{value}</h2>
        </div>
        <Icon size={30} />
      </CardContent>
    </Card>
  );

  if (!href) return cardContent;

  return (
    <Link href={href} className="block rounded-xl focus:outline-none">
      {cardContent}
    </Link>
  );
}
