"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Header } from "@/components";
import { AdminInquiryDetailView } from "@/components/admin/AdminInquiryDetailView";
import type { Inquiry } from "@/lib/mock-data";

export default function AdminInquiryDetailPage() {
  const { inquiryId } = useParams();
  const [inquiry, setInquiry] = useState<Inquiry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadInquiry() {
      if (!inquiryId || typeof inquiryId !== "string") return;

      setLoading(true);
      setError("");

      try {
        const response = await fetch(`/api/inquiries/${inquiryId}`);
        const payload = (await response.json()) as { data?: Inquiry; error?: string };

        if (!response.ok) {
          if (isMounted) {
            setError(payload.error ?? "Could not load inquiry details.");
          }
          return;
        }

        if (isMounted && payload.data) {
          setInquiry(payload.data);
        }
      } catch {
        if (isMounted) {
          setError("Network error while loading inquiry.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    void loadInquiry();

    return () => {
      isMounted = false;
    };
  }, [inquiryId]);

  async function handleStatusChange(inquiryId: string, newStatus: string) {
    try {
      const response = await fetch(`/api/inquiries/${inquiryId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ progress: newStatus }),
      });

      if (response.ok) {
        const payload = (await response.json()) as { data?: Inquiry };
        if (payload.data) {
          setInquiry(payload.data);
        }
      }
    } catch {
      setError("Failed to update status.");
    }
  }

  return (
    <>
      <Header isAuthenticated userRole="admin" />
      <main className="flex-1 bg-slate-50 py-10">
        <section className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          {loading && (
            <div className="py-12 text-center">
              <p className="text-slate-600">Loading inquiry details...</p>
            </div>
          )}

          {error && (
            <div className="rounded-lg bg-red-50 p-4 text-red-700">
              <p className="font-semibold">{error}</p>
            </div>
          )}

          {inquiry && (
            <AdminInquiryDetailView inquiry={inquiry} onStatusChange={handleStatusChange} />
          )}
        </section>
      </main>
    </>
  );
}
