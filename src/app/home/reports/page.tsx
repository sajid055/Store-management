"use client";

import { useEffect, useState } from "react";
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

import { Trash2, FileText, Download } from "lucide-react";

interface Report {
  id: string;
  title: string;
  type: string;
  createdAt: string;
  status: "Generated" | "Pending";
}

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    loadReports();
    const interval = setInterval(loadReports, 5 * 60 * 1000); // auto-refresh every 5 min
    setHydrated(true);
    return () => clearInterval(interval);
  }, []);

  const loadReports = async () => {
    try {
      const res = await fetch("/api/reports", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setReports(data);
    } catch {
      toast.error("Failed to load reports");
    }
  };

  const confirmDelete = () => {
    if (!deleteId) return;
    setReports((prev) => prev.filter((r) => r.id !== deleteId));
    setDeleteId(null);
    toast.success("Report deleted");
  };

  const filteredReports = reports.filter(
    (r) =>
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.type.toLowerCase().includes(search.toLowerCase())
  );

  if (!hydrated) return null; // prevent flicker

  return (
    <div className="flex h-full min-h-0 flex-col space-y-6">
      <h1 className="text-2xl font-bold text-white">Reports</h1>

      {/* SEARCH */}
      <Card className="bg-slate-900 border-slate-800">
        <CardContent className="flex justify-stretch pt-6 sm:justify-end">
          <Input
            placeholder="Search report..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-800 border-slate-700 text-white sm:max-w-sm"
          />
        </CardContent>
      </Card>

      {/* TABLE */}
      <Card className="bg-slate-900 border-slate-800 flex min-h-0 flex-1 flex-col">
        <CardHeader>
          <CardTitle className="text-white">All Reports</CardTitle>
        </CardHeader>
        <CardContent className="themed-scrollbar min-h-0 flex-1 overflow-auto">
          <table className="w-full min-w-[700px] text-sm sm:min-w-[820px]">
            <thead>
              <tr className="border-b border-slate-700 text-slate-400">
                <th className="px-4 py-4 text-left sm:px-6">Title</th>
                <th className="hidden px-4 py-4 text-left sm:px-6 md:table-cell">Type</th>
                <th className="px-4 py-4 text-left sm:px-6">Date</th>
                <th className="px-4 py-4 text-left sm:px-6">Status</th>
                <th className="px-4 py-4 text-left sm:px-6">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredReports.map((report) => (
                <tr
                  key={report.id}
                  className="border-b border-slate-800 hover:bg-slate-800/40"
                >
                  <td className="px-4 py-4 text-slate-300 sm:px-6">
                    <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-blue-400" />
                    {report.title}
                    </div>
                  </td>
                  <td className="hidden px-4 py-4 text-slate-300 sm:px-6 md:table-cell">{report.type}</td>
                  <td className="px-4 py-4 text-slate-300 sm:px-6">
                    {new Date(report.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-4 sm:px-6">
                    <Badge
                      className={
                        report.status === "Generated"
                          ? "bg-green-600"
                          : "bg-yellow-600"
                      }
                    >
                      {report.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 sm:px-6">
                    <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        window.open(
                          `/api/reports/download?id=${report.id}&format=pdf`
                        )
                      }
                    >
                      <Download className="h-4 w-4 mr-1" /> PDF
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        window.open(
                          `/api/reports/download?id=${report.id}&format=csv`
                        )
                      }
                    >
                      <Download className="h-4 w-4 mr-1" /> CSV
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => setDeleteId(report.id)}
                    >
                      <Trash2 className="h-4 w-4 mr-1" /> Delete
                    </Button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredReports.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="py-6 text-center text-slate-400"
                  >
                    No reports found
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
            <h2 className="text-lg font-semibold mb-2">Delete report?</h2>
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
