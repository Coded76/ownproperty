"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/Button";
import { formatUsd, type Property } from "@/lib/mock-data";

const statusOptions = ["Available", "Empty", "Sold"] as const;

function getStatusClasses(status: Property["status"]) {
  if (status === "Available") {
    return "bg-emerald-100 text-emerald-700";
  }

  if (status === "Empty") {
    return "bg-amber-100 text-amber-700";
  }

  return "bg-slate-200 text-slate-700";
}

export function AdminPropertiesTable({ properties }: { properties: Property[] }) {
  const [rows, setRows] = useState(properties);
  const [drafts, setDrafts] = useState<Record<string, Property["status"]>>(() =>
    Object.fromEntries(properties.map((property) => [property.id, property.status]))
  );
  const [savingId, setSavingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Record<string, string>>({});

  const changedIds = useMemo(() => {
    return new Set(
      rows.filter((property) => drafts[property.id] !== property.status).map((property) => property.id)
    );
  }, [drafts, rows]);

  async function saveStatus(propertyId: string) {
    const nextStatus = drafts[propertyId];

    if (!nextStatus) {
      return;
    }

    setSavingId(propertyId);
    setFeedback((prev) => ({ ...prev, [propertyId]: "" }));

    try {
      const response = await fetch(`/api/properties/${propertyId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      const payload = (await response.json()) as { data?: Property; error?: string };

      if (!response.ok || !payload.data) {
        setFeedback((prev) => ({ ...prev, [propertyId]: payload.error ?? "Could not update status." }));
        return;
      }

      const updatedProperty = payload.data;

      setRows((prev) => prev.map((property) => (property.id === propertyId ? updatedProperty : property)));
      setDrafts((prev) => ({ ...prev, [propertyId]: updatedProperty.status }));
      setFeedback((prev) => ({ ...prev, [propertyId]: "Saved." }));
    } catch {
      setFeedback((prev) => ({ ...prev, [propertyId]: "Network error. Please try again." }));
    } finally {
      setSavingId(null);
    }
  }

  if (rows.length === 0) {
    return <p className="mt-6 text-sm text-slate-500">No listings yet. Add your first property to get started.</p>;
  }

  return (
    <div className="mt-6 overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-slate-500">
            <th className="py-2 pr-4">Title</th>
            <th className="py-2 pr-4">Location</th>
            <th className="py-2 pr-4">Region</th>
            <th className="py-2 pr-4">Current Status</th>
            <th className="py-2 pr-4">Update Status</th>
            <th className="py-2 pr-4">Price</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((item) => {
            const nextStatus = drafts[item.id] ?? item.status;
            const hasChanged = changedIds.has(item.id);
            const message = feedback[item.id];

            return (
              <tr key={item.id} className="border-b border-slate-100 align-top">
                <td className="py-3 pr-4 font-medium text-slate-900">{item.title}</td>
                <td className="py-3 pr-4 text-slate-700">
                  {item.city}, {item.country}
                </td>
                <td className="py-3 pr-4 text-slate-700">{item.region}</td>
                <td className="py-3 pr-4">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusClasses(item.status)}`}>
                    {item.status}
                  </span>
                </td>
                <td className="py-3 pr-4">
                  <div className="flex min-w-55 flex-col gap-2 md:flex-row md:items-center">
                    <select
                      value={nextStatus}
                      onChange={(event) => {
                        const value = event.target.value as Property["status"];
                        setDrafts((prev) => ({ ...prev, [item.id]: value }));
                      }}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700"
                    >
                      {statusOptions.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                    <Button
                      size="sm"
                      onClick={() => saveStatus(item.id)}
                      isLoading={savingId === item.id}
                      disabled={!hasChanged || savingId === item.id}
                    >
                      Save
                    </Button>
                  </div>
                  {message && (
                    <p className={`mt-2 text-xs ${message === "Saved." ? "text-emerald-600" : "text-red-600"}`}>
                      {message}
                    </p>
                  )}
                </td>
                <td className="py-3 pr-4 font-medium text-slate-900">{formatUsd(item.priceUsd)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}