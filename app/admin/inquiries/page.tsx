"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Header } from "@/components";
import { Button } from "@/components/Button";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import type { Inquiry } from "@/lib/mock-data";

type ProgressFilter = "All" | "New" | "Documents Pending" | "Documents Submitted" | "Reviewed";

export default function AdminInquiriesPage() {
  const [filter, setFilter] = useState<ProgressFilter>("All");
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadInquiries() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch("/api/inquiries", { cache: "no-store" });
        const payload = (await response.json()) as { data?: Inquiry[]; error?: string };

        if (!response.ok) {
          if (isMounted) {
            setError(payload.error ?? "Could not load inquiries.");
          }
          return;
        }

        if (isMounted) {
          setInquiries(payload.data ?? []);
        }
      } catch {
        if (isMounted) {
          setError("Network error while loading inquiries.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void loadInquiries();

    return () => {
      isMounted = false;
    };
  }, []);

  const rows = useMemo(() => {
    if (filter === "All") return inquiries;
    return inquiries.filter((item) => item.progress === filter);
  }, [filter, inquiries]);

  return (
    <>
      <Header isAuthenticated userRole="admin" />
      <main className="flex-1 bg-slate-50 py-10">
        <section className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange-500">Admin</p>
              <h1 className="text-3xl font-bold text-slate-900">Customer Inquiries</h1>
            </div>
            <div className="flex gap-3">
              <Link href="/admin">
                <Button variant="ghost">Back To Dashboard</Button>
              </Link>
              <Link href="/admin/new-property">
                <Button>Add Property</Button>
              </Link>
            </div>
          </div>

          <RevealOnScroll>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <p className="text-sm text-slate-600">Track application status and document progress.</p>
              <select
                value={filter}
                onChange={(event) => setFilter(event.target.value as ProgressFilter)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700"
              >
                <option value="All">All statuses</option>
                <option value="New">New</option>
                <option value="Documents Pending">Documents Pending</option>
                <option value="Documents Submitted">Documents Submitted</option>
                <option value="Reviewed">Reviewed</option>
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2 pr-4">Customer</th>
                    <th className="py-2 pr-4">Contact</th>
                    <th className="py-2 pr-4">Property</th>
                    <th className="py-2 pr-4">Region</th>
                    <th className="py-2 pr-4">Payment Method</th>
                    <th className="py-2 pr-4">Submitted</th>
                    <th className="py-2 pr-4">Progress</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((item) => (
                    <Link key={item.id} href={`/admin/inquiries/${item.id}`}>
                      <tr className="border-b border-slate-100 cursor-pointer transition-colors hover:bg-slate-50">
                        <td className="py-3 pr-4 font-medium text-slate-900">{item.customerName}</td>
                        <td className="py-3 pr-4 text-slate-600">
                          <p>{item.email}</p>
                          <p>{item.phone}</p>
                        </td>
                        <td className="py-3 pr-4 text-slate-700">{item.propertyTitle}</td>
                        <td className="py-3 pr-4 text-slate-700">{item.region}</td>
                        <td className="py-3 pr-4">
                          {item.paymentMethod ? (
                            <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                              {item.paymentMethod}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400">—</span>
                          )}
                        </td>
                        <td className="py-3 pr-4 text-slate-700">{item.submittedAt}</td>
                        <td className="py-3 pr-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                              item.progress === "New"
                                ? "bg-blue-100 text-blue-700"
                                : item.progress === "Documents Pending"
                                  ? "bg-amber-100 text-amber-700"
                                  : item.progress === "Documents Submitted"
                                    ? "bg-emerald-100 text-emerald-700"
                                    : "bg-slate-200 text-slate-700"
                            }`}
                          >
                            {item.progress}
                          </span>
                        </td>
                      </tr>
                    </Link>
                  ))}
                </tbody>
              </table>
            </div>

            {rows.length === 0 && (
              <p className="py-6 text-center text-sm text-slate-500">No inquiries matched this filter.</p>
            )}

            {loading && (
              <p className="py-6 text-center text-sm text-slate-500">Loading inquiries...</p>
            )}

            {error && (
              <p className="py-6 text-center text-sm text-red-600">{error}</p>
            )}
            </div>
          </RevealOnScroll>
        </section>
      </main>
    </>
  );
}
