"use client";

import { useEffect, useState } from "react";
import AppShell from "../home/components/AppShell";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";
import { readUserScopedValue, writeUserScopedValue } from "@/lib/userScopedStorage";

const STORE_SETTINGS_UPDATED_EVENT = "store-settings-updated";

export default function SettingsPage() {
  const [storeName, setStoreName] = useState(() => {
    return readUserScopedValue<string>("storeName", "");
  });
  const [gst, setGst] = useState(() => {
    return readUserScopedValue<string>("storeGst", "");
  });

  useEffect(() => {
    const sync = () => {
      setStoreName(readUserScopedValue<string>("storeName", ""));
      setGst(readUserScopedValue<string>("storeGst", ""));
    };

    window.addEventListener("auth-user-updated", sync);
    window.addEventListener("storage", sync);
    window.addEventListener("focus", sync);

    return () => {
      window.removeEventListener("auth-user-updated", sync);
      window.removeEventListener("storage", sync);
      window.removeEventListener("focus", sync);
    };
  }, []);

  const handleSave = () => {
    const normalizedStoreName = storeName.trim();
    if (!normalizedStoreName) {
      toast.error("Store name cannot be empty");
      return;
    }

    const normalizedGst = gst.trim();

    writeUserScopedValue("storeName", normalizedStoreName);
    writeUserScopedValue("storeGst", normalizedGst);
    setStoreName(normalizedStoreName);
    setGst(normalizedGst);
    window.dispatchEvent(new CustomEvent(STORE_SETTINGS_UPDATED_EVENT));
    toast.success("Settings saved successfully");
  };

  const handleStoreNameChange = (value: string) => {
    setStoreName(value);
  };

  const handleGstChange = (value: string) => {
    setGst(value);
  };

  return (
    <AppShell>
      <div className="themed-scrollbar h-full min-h-0 overflow-auto">
        <div className="mx-auto w-full max-w-3xl space-y-5 sm:space-y-6">
          <h1 className="text-xl font-semibold sm:text-2xl">Store Settings</h1>

          <Card className="bg-[#111827] border-none">
            <CardHeader>
              <CardTitle className="text-white">Store Information</CardTitle>
            </CardHeader>
            <CardContent>
              <label className="text-sm text-gray-400">Store Name</label>
              <Input
                placeholder="Enter store name"
                value={storeName}
                onChange={(e) => handleStoreNameChange(e.target.value)}
                className="mt-1 text-white placeholder:text-gray-500"
              />
            </CardContent>
          </Card>

          <Card className="bg-[#111827] border-none">
            <CardHeader>
              <CardTitle className="text-white">Tax Settings</CardTitle>
            </CardHeader>
            <CardContent>
              <label className="text-sm text-gray-400">GST (%)</label>
              <Input
                type="number"
                placeholder="Enter GST percentage"
                value={gst}
                onChange={(e) => handleGstChange(e.target.value)}
                className="mt-1 text-white placeholder:text-gray-500"
              />
            </CardContent>
          </Card>

          <div className="flex justify-stretch sm:justify-end">
            <Button
              onClick={handleSave}
              className="w-full sm:w-auto bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 px-6 py-2 rounded-lg shadow-lg cursor-pointer"
            >
              Save Changes
            </Button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
