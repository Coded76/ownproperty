import { Header } from "@/components";
import { PropertyFilters } from "@/components/customer/PropertyFilters";

export const dynamic = "force-dynamic";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import { listProperties } from "@/lib/server/database";

export default async function ExplorePage() {
  const properties = await listProperties();

  return (
    <>
      <Header isAuthenticated={false} />
      <main className="flex-1 bg-slate-50 py-12">
        <section className="mx-auto max-w-7xl space-y-6 sm:space-y-8 px-4 sm:px-6 lg:px-8">
          <RevealOnScroll>
            <div>
              <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.25em] text-orange-500">
                Property Marketplace
              </p>
              <h1 className="mt-1 sm:mt-2 text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900\">Browse Available Estates</h1>
              <p className="mt-2 sm:mt-3 max-w-3xl text-sm sm:text-base text-slate-600\">
                Explore premium listings in the US and abroad. Open any listing to view
                full details and begin your guided inquiry and document process.
              </p>
            </div>
          </RevealOnScroll>

          <RevealOnScroll delayMs={80}>
            <PropertyFilters properties={properties} />
          </RevealOnScroll>
        </section>
      </main>
    </>
  );
}
