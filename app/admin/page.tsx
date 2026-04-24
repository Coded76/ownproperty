import Link from "next/link";
import { Header } from "@/components";

export const dynamic = "force-dynamic";
import { AdminPropertiesTable } from "@/components/admin/AdminPropertiesTable";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/Card";
import { Button } from "@/components/Button";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import { formatUsd } from "@/lib/mock-data";
import { listInquiries, listProperties } from "@/lib/server/database";

export default async function AdminDashboardPage() {
  const properties = await listProperties();
  const inquiries = await listInquiries(undefined, 3);
  const available = properties.filter((item) => item.status === "Available").length;
  const empty = properties.filter((item) => item.status === "Empty").length;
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
                  <p className="text-sm uppercase tracking-wide text-slate-500">Empty</p>
                  <p className="text-3xl font-bold text-amber-500">{empty}</p>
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
              <CardDescription>Manage your current inventory and update each apartment status in place.</CardDescription>

              <AdminPropertiesTable properties={properties} />
            </CardContent>
          </Card>
          </RevealOnScroll>

          <RevealOnScroll delayMs={140}>
            <Card>
              <CardContent>
              <CardTitle className="text-2xl">Recent Inquiry Snapshot</CardTitle>
              <CardDescription>Top 3 newest inquiries from customers.</CardDescription>

              <div className="mt-4 space-y-3">
                {inquiries.map((inquiry) => (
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
