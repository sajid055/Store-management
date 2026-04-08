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
import { useCustomers } from "@/context/customerContext";

export default function CustomersPage() {
  const { customers, setCustomers } = useCustomers();

  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [orders, setOrders] = useState<number | "">("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState<number | null>(null);

  /* VALIDATION */
  const validate = () => {
    let hasError = false;
    if (!name.trim()) {
      hasError = true;
    }

    if (!mobile.trim()) {
      hasError = true;
    } else if (!/^\d{10}$/.test(mobile)) {
      hasError = true;
    } else {
      const duplicate = customers.find(
        (c) => c.mobile === mobile && c.id !== editingId
      );
      if (duplicate) {
        hasError = true;
      }
    }

    if (orders === "") {
      hasError = true;
    }
    if (hasError) toast.error("Please fix the errors");
    return !hasError;
  };

  /* ADD / UPDATE */
  const handleSave = () => {
    if (!validate()) return;

    const finalOrders = Number(orders);

    if (editingId) {
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === editingId
            ? { ...c, name, mobile, orders: finalOrders }
            : c
        )
      );
      toast.success("Customer updated");
    } else {
      setCustomers((prev) => [
        ...prev,
        {
          id: Date.now(),
          name,
          mobile,
          orders: finalOrders,
        },
      ]);
      toast.success("Customer added");
    }

    setName("");
    setMobile("");
    setOrders("");
    setEditingId(null);
  };

  /* DELETE */
  const confirmDelete = () => {
    if (!deleteId) return;
    setCustomers((prev) => prev.filter((c) => c.id !== deleteId));
    setDeleteId(null);
    toast.success("Customer deleted");
  };

  /* EDIT */
  const handleEdit = (cust: (typeof customers)[number]) => {
    setName(cust.name);
    setMobile(cust.mobile);
    setOrders(cust.orders);
    setEditingId(cust.id);
  };

  /* FILTER */
  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.mobile.includes(search)
  );

  return (
    <div className="flex h-full min-h-0 flex-col space-y-6">
      <h1 className="text-2xl font-bold">Customers</h1>

      {/* FORM */}
      <Card className="bg-slate-900 border-slate-800">
        <CardContent className="flex flex-wrap items-center gap-3 pt-6">
          <Input
            placeholder="Customer name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-slate-800 border-slate-700 text-white md:w-[220px] lg:w-[240px]"
          />

          <Input
            placeholder="Mobile number"
            maxLength={10}
            value={mobile}
            onChange={(e) =>
              setMobile(e.target.value.replace(/\D/g, ""))
            }
            className="w-full bg-slate-800 border-slate-700 text-white md:w-[220px] lg:w-[240px]"
          />

          <Input
            type="number"
            placeholder="Orders"
            value={orders}
            onChange={(e) =>
              e.target.value === ""
                ? setOrders("")
                : setOrders(Number(e.target.value))
            }
            className="w-full bg-slate-800 border-slate-700 text-white md:w-[140px] lg:w-[160px]"
          />

          <Button
            onClick={handleSave}
            className="w-full shrink-0 cursor-pointer bg-blue-600 sm:w-auto"
          >
            <Plus className="h-4 w-4 mr-2" />
            {editingId ? "Update" : "Add"}
          </Button>

          <Input
            placeholder="Search customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-800 border-slate-700 text-white md:ml-auto md:w-[240px] lg:w-[300px]"
          />
        </CardContent>
      </Card>

      {/* TABLE */}
      <Card className="bg-slate-900 border-slate-800 flex min-h-0 flex-1 flex-col">
        <CardHeader>
          <CardTitle className="text-white">All Customers</CardTitle>
        </CardHeader>

        <CardContent className="themed-scrollbar min-h-0 flex-1 overflow-auto">
          <table className="w-full min-w-[700px] text-sm sm:min-w-[820px]">
            <thead>
              <tr className="border-b border-slate-700 text-slate-400">
                <th className="px-4 py-3 text-left sm:px-6">Name</th>
                <th className="px-4 py-3 text-left sm:px-6">Mobile</th>
                <th className="px-4 py-3 text-left sm:px-6">Orders</th>
                <th className="hidden px-4 py-3 text-left md:table-cell sm:px-6">Status</th>
                <th className="px-4 py-3 text-left sm:px-6">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredCustomers.map((cust) => (
                <tr
                  key={cust.id}
                  className="border-b border-slate-800 hover:bg-slate-800/40"
                >
                  <td className="px-4 py-3 text-slate-300 sm:px-6">{cust.name}</td>
                  <td className="px-4 py-3 text-slate-300 sm:px-6">{cust.mobile}</td>
                  <td className="px-4 py-3 text-slate-300 sm:px-6">{cust.orders}</td>
                  <td className="hidden px-4 py-3 md:table-cell sm:px-6">
                    <Badge
                      className={
                        cust.orders > 0 ? "bg-green-600" : "bg-slate-500"
                      }
                    >
                      {cust.orders > 0 ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 sm:px-6">
                    <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(cust)}
                      className="cursor-pointer"
                    >
                      <Pencil className="h-4 w-4 mr-1" /> Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => setDeleteId(cust.id)}
                      className="cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4 mr-1" /> Delete
                    </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {/* DELETE MODAL */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-sm rounded-lg border border-slate-700 bg-slate-900 p-4 sm:p-6">
            <h2 className="text-lg font-semibold mb-2">
              Delete customer?
            </h2>
            <p className="text-slate-400 mb-6">
              This action cannot be undone.
            </p>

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
