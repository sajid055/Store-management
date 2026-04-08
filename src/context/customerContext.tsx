"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { readUserScopedValue, writeUserScopedValue } from "@/lib/userScopedStorage";

export interface Customer {
  id: number;
  name: string;
  mobile: string;
  orders: number;
}

interface CustomerContextType {
  customers: Customer[];
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
  fetchCustomers: () => void;
}

const CustomerContext = createContext<CustomerContextType | undefined>(undefined);

export function CustomerProvider({ children }: { children: React.ReactNode }) {
  const [customers, setCustomers] = useState<Customer[]>(() =>
    readUserScopedValue<Customer[]>("customers", [])
  );

  const fetchCustomers = () => {
    setCustomers(readUserScopedValue<Customer[]>("customers", []));
  };

  useEffect(() => {
    const sync = () => fetchCustomers();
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
    writeUserScopedValue("customers", customers);
  }, [customers]);

  return (
    <CustomerContext.Provider value={{ customers, setCustomers, fetchCustomers }}>
      {children}
    </CustomerContext.Provider>
  );
}

export function useCustomers() {
  const context = useContext(CustomerContext);
  if (!context) {
    throw new Error("useCustomers must be used inside CustomerProvider");
  }
  return context;
}
