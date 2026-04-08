"use client";

import { useState } from "react";
import toast from "react-hot-toast";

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
import { useCategories } from "@/context/categoryContext";

interface Category {
  id: number;
  name: string;
  products: number;
  status: "Active" | "Inactive";
}

export default function CategoriesPage() {
  const { categories, setCategories } = useCategories();

  const [name, setName] = useState("");
  const [products, setProducts] = useState<number | "">("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState<number | null>(null);

  /* ADD / UPDATE */
  const handleSave = () => {
    if (!name.trim()) {
      toast.error("Category name required");
      return;
    }

    const finalProducts = products === "" ? 0 : products;
    const status: "Active" | "Inactive" =
      finalProducts > 0 ? "Active" : "Inactive";

    if (editingId) {
      setCategories((prev) =>
        prev.map((c) =>
          c.id === editingId
            ? { ...c, name, products: finalProducts, status }
            : c
        )
      );
      toast.success("Category updated");
    } else {
      setCategories((prev) => [
        ...prev,
        {
          id: Date.now(),
          name,
          products: finalProducts,
          status,
        },
      ]);
      toast.success("Category added");
    }

    setName("");
    setProducts("");
    setEditingId(null);
  };

  /* DELETE */
  const confirmDelete = () => {
    if (!deleteId) return;
    setCategories((prev) => prev.filter((c) => c.id !== deleteId));
    setDeleteId(null);
    toast.success("Category deleted");
  };

  /* EDIT */
  const handleEdit = (cat: Category) => {
    setName(cat.name);
    setProducts(cat.products);
    setEditingId(cat.id);
  };

  /* FILTER */
  const filteredCategories = categories.filter((cat) =>
    cat.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex h-full min-h-0 flex-col space-y-6">
      <h1 className="text-2xl font-bold text-white">Categories</h1>

      {/* FORM */}
      <Card className="bg-slate-900 border-slate-800">
        <CardContent className="flex flex-wrap items-center gap-3 pt-6">
          <Input
            placeholder="Category name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-slate-800 border-slate-700 text-white md:w-[240px] lg:w-[260px]"
          />

          <Input
            type="number"
            placeholder="Products count"
            value={products}
            onChange={(e) =>
              setProducts(
                e.target.value === "" ? "" : Number(e.target.value)
              )
            }
            className="w-full bg-slate-800 border-slate-700 text-white md:w-[170px] lg:w-[190px]"
          />

          <Button
            onClick={handleSave}
            className="w-full shrink-0 cursor-pointer bg-blue-600 sm:w-auto"
          >
            <Plus className="h-4 w-4 mr-2" />
            {editingId ? "Update" : "Add"}
          </Button>

          <Input
            placeholder="Search category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-800 border-slate-700 text-white md:ml-auto md:w-[260px] lg:w-[320px]"
          />
        </CardContent>
      </Card>

      {/* TABLE */}
      <Card className="bg-slate-900 border-slate-800 flex min-h-0 flex-1 flex-col">
        <CardHeader>
          <CardTitle className="text-white">All Categories</CardTitle>
        </CardHeader>

        <CardContent className="themed-scrollbar min-h-0 flex-1 overflow-auto">
          <table className="w-full min-w-[680px] text-sm sm:min-w-[780px]">
            <thead>
              <tr className="border-b border-slate-700 text-slate-400">
                <th className="px-4 py-4 text-left sm:px-6">Category</th>
                <th className="px-4 py-4 text-left sm:px-6">Products</th>
                <th className="px-4 py-4 text-left sm:px-6">Status</th>
                <th className="px-4 py-4 text-left sm:px-6">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredCategories.map((cat) => (
                <tr
                  key={cat.id}
                  className="border-b border-slate-800 hover:bg-slate-800/40"
                >
                  <td className="px-4 py-4 font-medium text-slate-300 sm:px-6">{cat.name}</td>
                  <td className="px-4 py-4 text-slate-300 sm:px-6">{cat.products}</td>
                  <td className="px-4 py-4 sm:px-6">
                    <Badge className={cat.status === "Active" ? "bg-green-600" : "bg-slate-500"}>
                      {cat.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 sm:px-6">
                    <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(cat)}
                      className="cursor-pointer"
                    >
                      <Pencil className="h-4 w-4 mr-1" /> Edit
                    </Button>

                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => setDeleteId(cat.id)}
                      className="cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4 mr-1" /> Delete
                    </Button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredCategories.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-slate-400">
                    No categories found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* DELETE MODAL */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-sm rounded-lg border border-slate-700 bg-slate-900 p-4 sm:p-6">
            <h2 className="text-lg font-semibold mb-2">Delete category?</h2>
            <p className="text-slate-400 mb-6">This action cannot be undone.</p>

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
