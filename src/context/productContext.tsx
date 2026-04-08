"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { readUserScopedValue, writeUserScopedValue } from "@/lib/userScopedStorage";

export type Product = {
  id: number;
  image: string;
  name: string;
  model: string;
  price: string;
  quantity: number;
  status: string;
};

type ProductsContextType = {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  fetchProducts: () => void;
};

const ProductsContext = createContext<ProductsContextType | undefined>(undefined);

export function ProductsProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(() =>
    readUserScopedValue<Product[]>("products", [])
  );

  const fetchProducts = () => {
    setProducts(readUserScopedValue<Product[]>("products", []));
  };

  useEffect(() => {
    const sync = () => fetchProducts();
    window.addEventListener("auth-user-updated", sync);
    window.addEventListener("storage", sync);
    window.addEventListener("focus", sync);

    return () => {
      window.removeEventListener("auth-user-updated", sync);
      window.removeEventListener("storage", sync);
      window.removeEventListener("focus", sync);
    };
  }, []);

  useEffect(() => {
    writeUserScopedValue("products", products);
  }, [products]);

  return (
    <ProductsContext.Provider value={{ products, setProducts, fetchProducts }}>
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductsContext);
  if (!context) {
    throw new Error("useProducts must be used within ProductsProvider");
  }
  return context;
}
