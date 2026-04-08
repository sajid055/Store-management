"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { readUserScopedValue, writeUserScopedValue } from "@/lib/userScopedStorage";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

import { Pencil, Trash2, Plus } from "lucide-react";

interface InventoryItem {
  id: number;
  name: string;
  stock: number;
  price: number;
}

export default function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);

  const [name, setName] = useState("");
  const [stock, setStock] = useState<number | "">("");
  const [price, setPrice] = useState<number | "">("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  const [deleteId, setDeleteId] = useState<number | null>(null);

  useEffect(() => {
    const loadItems = () => {
      setItems(readUserScopedValue<InventoryItem[]>("inventory", []));
    };

    loadItems();
    window.addEventListener("auth-user-updated", loadItems);
    window.addEventListener("storage", loadItems);
    window.addEventListener("focus", loadItems);

    return () => {
      window.removeEventListener("auth-user-updated", loadItems);
      window.removeEventListener("storage", loadItems);
      window.removeEventListener("focus", loadItems);
    };
  }, []);

  useEffect(() => {
    writeUserScopedValue("inventory", items);
  }, [items]);

  const validate = () => {
    let hasError = false;
    if (!name.trim()) {
      hasError = true;
    }

    if (stock === "") {
      hasError = true;
    }

    if (price === "") {
      hasError = true;
    }
    if (hasError) toast.error("Please fix the errors");
    return !hasError;
  };

  const handleSave = () => {
    if (!validate()) return;

    const finalStock = Number(stock);
    const finalPrice = Number(price);

    if (editingId) {
      setItems((prev) =>
        prev.map((i) =>
          i.id === editingId
            ? { ...i, name, stock: finalStock, price: finalPrice }
            : i
        )
      );
      toast.success("Item updated");
    } else {
      setItems((prev) => [
        ...prev,
        {
          id: Date.now(),
          name,
          stock: finalStock,
          price: finalPrice,
        },
      ]);
      toast.success("Item added");
    }

    setName("");
    setStock("");
    setPrice("");
    setEditingId(null);
  };

  const confirmDelete = () => {
    if (!deleteId) return;
    setItems((prev) => prev.filter((i) => i.id !== deleteId));
    setDeleteId(null);
    toast.success("Item deleted");
  };

  const handleEdit = (item: InventoryItem) => {
    setName(item.name);
    setStock(item.stock);
    setPrice(item.price);
    setEditingId(item.id);
  };

  const filteredItems = items.filter((i) =>
    i.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex h-full min-h-0 flex-col space-y-6">
      <h1 className="text-2xl font-bold">Inventory</h1>

      <Card className="bg-slate-900 border-slate-800">
        <CardContent className="flex flex-wrap items-center gap-3 pt-6">
          <Input
            placeholder="Product name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-slate-800 border-slate-700 text-white md:w-[220px] lg:w-[240px]"
          />

          <Input
            type="number"
            placeholder="Stock"
            value={stock}
            onChange={(e) =>
              e.target.value === "" ? setStock("") : setStock(Number(e.target.value))
            }
            className="w-full bg-slate-800 border-slate-700 text-white md:w-[140px] lg:w-[160px]"
          />

          <Input
            type="number"
            placeholder="Price"
            value={price}
            onChange={(e) =>
              e.target.value === "" ? setPrice("") : setPrice(Number(e.target.value))
            }
            className="w-full bg-slate-800 border-slate-700 text-white md:w-[160px] lg:w-[180px]"
          />

          <Button
            onClick={handleSave}
            className="w-full shrink-0 cursor-pointer bg-blue-600 sm:w-auto"
          >
            <Plus className="mr-2 h-4 w-4" />
            {editingId ? "Update" : "Add"}
          </Button>

          <Input
            placeholder="Search product..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-800 border-slate-700 text-white md:ml-auto md:w-[240px] lg:w-[300px]"
          />
        </CardContent>
      </Card>

      <Card className="bg-slate-900 border-slate-800 flex min-h-0 flex-1 flex-col">
        <CardHeader>
          <CardTitle className="text-white">All Products</CardTitle>
        </CardHeader>

        <CardContent className="themed-scrollbar min-h-0 flex-1 overflow-auto">
          <table className="w-full min-w-[700px] text-sm sm:min-w-[820px]">
            <thead>
              <tr className="border-b border-slate-700 text-slate-400">
                <th className="px-4 py-3 text-left sm:px-6">Name</th>
                <th className="px-4 py-3 text-left sm:px-6">Stock</th>
                <th className="px-4 py-3 text-left sm:px-6">Price</th>
                <th className="hidden px-4 py-3 text-left sm:px-6 md:table-cell">Status</th>
                <th className="px-4 py-3 text-left sm:px-6">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-slate-800 hover:bg-slate-800/40"
                >
                  <td className="px-4 py-3 text-slate-300 sm:px-6">{item.name}</td>
                  <td className="px-4 py-3 text-slate-300 sm:px-6">{item.stock}</td>
                  <td className="px-4 py-3 text-slate-300 sm:px-6">Rs {item.price}</td>
                  <td className="hidden px-4 py-3 sm:px-6 md:table-cell">
                    <Badge className={item.stock > 0 ? "bg-green-600" : "bg-red-600"}>
                      {item.stock > 0 ? "In Stock" : "Out of Stock"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 sm:px-6">
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEdit(item)}
                        className="cursor-pointer"
                      >
                        <Pencil className="mr-1 h-4 w-4" /> Edit
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => setDeleteId(item.id)}
                        className="cursor-pointer"
                      >
                        <Trash2 className="mr-1 h-4 w-4" /> Delete
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-sm rounded-lg border border-slate-700 bg-slate-900 p-4 sm:p-6">
            <h2 className="mb-2 text-lg font-semibold">Delete item?</h2>
            <p className="mb-6 text-slate-400">This action cannot be undone.</p>

            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setDeleteId(null)}
                className="cursor-pointer"
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={confirmDelete}
                className="cursor-pointer"
              >
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
