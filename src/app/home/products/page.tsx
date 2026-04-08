"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { useProducts, Product } from "@/context/productContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const emptyProduct: Product = {
  id: 0,
  name: "",
  model: "",
  price: "",
  quantity: 0,
  status: "Enabled",
  image: "",
};

export default function ProductListPage() {
  const { products, setProducts } = useProducts();
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState<Product>(emptyProduct);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const openAddModal = () => {
    setFormData(emptyProduct);
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setFormData(product);
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!formData.name.trim()) {
      toast.error("Product name required");
      return;
    }

    if (formData.id) {
      setProducts((prev) => prev.map((p) => (p.id === formData.id ? formData : p)));
      toast.success("Product updated");
    } else {
      setProducts((prev) => [...prev, { ...formData, id: Date.now() }]);
      toast.success("Product added");
    }

    setModalOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteId) return;
    setProducts((prev) => prev.filter((p) => p.id !== deleteId));
    setDeleteId(null);
    toast.success("Product deleted");
  };

  return (
    <div className="flex h-full min-h-0 flex-col space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-xl font-bold">
          Product List <span className="text-gray-400">({products.length})</span>
        </h2>
        <button
          onClick={openAddModal}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-green-500 px-4 py-2 hover:bg-green-600 sm:w-auto"
        >
          <Plus size={18} /> Add Product
        </button>
      </div>

      <Card className="flex min-h-0 flex-1 flex-col border-slate-800 bg-slate-900">
        <CardHeader>
          <CardTitle className="text-white">All Products</CardTitle>
        </CardHeader>
        <CardContent className="themed-scrollbar min-h-0 flex-1 overflow-auto">
          <table className="w-full min-w-[700px] text-sm sm:min-w-[820px]">
            <thead>
              <tr className="border-b border-slate-700 text-slate-400">
                <th className="px-4 py-3 text-left sm:px-6">Name</th>
                <th className="hidden px-4 py-3 text-left sm:table-cell sm:px-6">Model</th>
                <th className="px-4 py-3 text-left sm:px-6">Price</th>
                <th className="px-4 py-3 text-left sm:px-6">Qty</th>
                <th className="hidden px-4 py-3 text-left md:table-cell sm:px-6">Status</th>
                <th className="px-4 py-3 text-left sm:px-6">Action</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-b border-slate-800 hover:bg-slate-800/40">
                  <td className="px-4 py-3 text-slate-300 sm:px-6">{p.name}</td>
                  <td className="hidden px-4 py-3 text-slate-300 sm:table-cell sm:px-6">
                    {p.model}
                  </td>
                  <td className="px-4 py-3 text-slate-300 sm:px-6">{p.price}</td>
                  <td className="px-4 py-3 text-slate-300 sm:px-6">{p.quantity}</td>
                  <td className="hidden px-4 py-3 text-slate-300 md:table-cell sm:px-6">
                    {p.status}
                  </td>
                  <td className="px-4 py-3 sm:px-6">
                    <div className="flex gap-2">
                      <button
                        onClick={() => openEditModal(p)}
                        className="cursor-pointer rounded bg-blue-500 px-3 py-1 hover:bg-blue-600"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => setDeleteId(p.id)}
                        className="cursor-pointer rounded bg-red-500 px-3 py-1 hover:bg-red-600"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-400">
                    No products found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-md space-y-3 overflow-y-auto rounded-xl border border-slate-700 bg-slate-900 p-4 text-white sm:p-6">
            <h2 className="text-lg font-semibold">{formData.id ? "Edit Product" : "Add Product"}</h2>

            <input
              className="w-full rounded border border-slate-700 bg-transparent p-2"
              placeholder="Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />

            <input
              className="w-full rounded border border-slate-700 bg-transparent p-2"
              placeholder="Model"
              value={formData.model}
              onChange={(e) => setFormData({ ...formData, model: e.target.value })}
            />

            <input
              className="w-full rounded border border-slate-700 bg-transparent p-2"
              placeholder="Price"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
            />

            <input
              type="number"
              className="w-full rounded border border-slate-700 bg-transparent p-2"
              placeholder="Quantity"
              value={formData.quantity}
              onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
            />

            <select
              className="w-full rounded border border-slate-700 bg-transparent p-2"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="Enabled">Enabled</option>
              <option value="Disabled">Disabled</option>
            </select>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setModalOpen(false)}
                className="cursor-pointer rounded bg-gray-600 px-3 py-1"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="cursor-pointer rounded bg-blue-500 px-3 py-1 hover:bg-blue-600"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-sm rounded-lg border border-slate-700 bg-slate-900 p-4 sm:p-6">
            <h2 className="mb-2 text-lg font-semibold">Delete product?</h2>
            <p className="mb-6 text-slate-400">This action cannot be undone.</p>

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="cursor-pointer rounded bg-gray-600 px-3 py-1"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="cursor-pointer rounded bg-red-600 px-3 py-1 hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
