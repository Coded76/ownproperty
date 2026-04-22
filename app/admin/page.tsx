import Link from "next/link";
import { Header } from "@/components";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/Card";
import { Button } from "@/components/Button";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import { formatUsd, initialInquiries, properties } from "@/lib/mock-data";

export default function AdminDashboardPage() {
  const available = properties.filter((item) => item.status === "Available").length;
  const underReview = properties.filter((item) => item.status === "Under Review").length;
  const sold = properties.filter((item) => item.status === "Sold").length;

  return (
    <>
      <Header isAuthenticated userRole="admin" />
      <main className="flex-1 bg-slate-50 py-10">
        <section className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-orange-500">Admin</p>
              <h1 className="mt-2 text-4xl font-bold text-slate-900">Property Management Dashboard</h1>
            </div>
            <div className="flex gap-3">
              <Link href="/admin/new-property">
                <Button>Add New Property</Button>
              </Link>
              <Link href="/admin/inquiries">
                <Button variant="secondary">View Inquiries</Button>
              </Link>
            </div>
          </div>

          <RevealOnScroll>
            <div className="grid gap-4 md:grid-cols-4">
              <Card>
                <CardContent>
                  <p className="text-sm uppercase tracking-wide text-slate-500">Total Listings</p>
                  <p className="text-3xl font-bold text-slate-900">{properties.length}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent>
                  <p className="text-sm uppercase tracking-wide text-slate-500">Available</p>
                  <p className="text-3xl font-bold text-emerald-600">{available}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent>
                  <p className="text-sm uppercase tracking-wide text-slate-500">Under Review</p>
                  <p className="text-3xl font-bold text-amber-500">{underReview}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent>
                  <p className="text-sm uppercase tracking-wide text-slate-500">Sold</p>
                  <p className="text-3xl font-bold text-slate-900">{sold}</p>
                </CardContent>
              </Card>
            </div>
          </RevealOnScroll>

          <RevealOnScroll delayMs={90}>
            <Card>
              <CardContent>
              <CardTitle className="text-2xl">Current Property Listings</CardTitle>
              <CardDescription>Manage inventory before database integration.</CardDescription>

              <div className="mt-6 overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-4">Title</th>
                      <th className="py-2 pr-4">Location</th>
                      <th className="py-2 pr-4">Region</th>
                      <th className="py-2 pr-4">Status</th>
                      <th className="py-2 pr-4">Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {properties.map((item) => (
                      <tr key={item.id} className="border-b border-slate-100">
                        <td className="py-3 pr-4 font-medium text-slate-900">{item.title}</td>
                        <td className="py-3 pr-4 text-slate-700">
                          {item.city}, {item.country}
                        </td>
                        <td className="py-3 pr-4 text-slate-700">{item.region}</td>
                        <td className="py-3 pr-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                              item.status === "Available"
                                ? "bg-emerald-100 text-emerald-700"
                                : item.status === "Under Review"
                                  ? "bg-amber-100 text-amber-700"
                                  : "bg-slate-200 text-slate-700"
                            }`}
                          >
                            {item.status}
                          </span>
                        </td>
                        <td className="py-3 pr-4 font-medium text-slate-900">{formatUsd(item.priceUsd)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
          </RevealOnScroll>

          <RevealOnScroll delayMs={140}>
            <Card>
              <CardContent>
              <CardTitle className="text-2xl">Recent Inquiry Snapshot</CardTitle>
              <CardDescription>Top 3 newest inquiries from customers.</CardDescription>

              <div className="mt-4 space-y-3">
                {initialInquiries.map((inquiry) => (
                  <div
                    key={inquiry.id}
                    className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200 p-4 md:flex-row md:items-center"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">{inquiry.customerName}</p>
                      <p className="text-sm text-slate-600">
                        {inquiry.propertyTitle} • {inquiry.region}
                      </p>
                    </div>
                    <p className="text-sm text-slate-600">{inquiry.progress}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          </RevealOnScroll>
        </section>
      </main>
    </>
  );
}
