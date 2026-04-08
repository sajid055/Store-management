"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { readUserScopedValue, writeUserScopedValue } from "@/lib/userScopedStorage";

export interface Category {
  id: number;
  name: string;
  products: number;
  status: "Active" | "Inactive";
}

interface CategoryContextType {
  categories: Category[];
  setCategories: React.Dispatch<React.SetStateAction<Category[]>>;
  fetchCategories: () => void;
}

const CategoryContext = createContext<CategoryContextType | undefined>(undefined);

export function CategoryProvider({ children }: { children: React.ReactNode }) {
  const [categories, setCategories] = useState<Category[]>(() =>
    readUserScopedValue<Category[]>("categories", [])
  );

  const fetchCategories = () => {
    setCategories(readUserScopedValue<Category[]>("categories", []));
  };

  useEffect(() => {
    const sync = () => fetchCategories();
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
    writeUserScopedValue("categories", categories);
  }, [categories]);

  return (
    <CategoryContext.Provider value={{ categories, setCategories, fetchCategories }}>
      {children}
    </CategoryContext.Provider>
  );
}

export function useCategories() {
  const context = useContext(CategoryContext);
  if (!context) {
    throw new Error("useCategories must be used inside CategoryProvider");
  }
  return context;
}
