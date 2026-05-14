import Link from "next/link";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";
import { Header } from "@/components";
import { Badge } from "@/components/Badge";
import { PropertyImageGallery } from "@/components/PropertyImageGallery";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import { DocumentIntakeForm } from "@/components/customer/DocumentIntakeForm";
import { formatUsd } from "@/lib/mock-data";
import { getPropertyByIdOrSlug } from "@/lib/server/database";

interface PropertyPageProps {
  params: Promise<{ propertyId: string }>;
}

export default async function PropertyDetailsPage({ params }: PropertyPageProps) {
  const { propertyId } = await params;
  const property = await getPropertyByIdOrSlug(propertyId);

  if (!property) {
    notFound();
  }

  return (
    <>
      <Header isAuthenticated={false} />
      <main className="flex-1 w-full overflow-hidden bg-slate-50 py-4 sm:py-6 md:py-10">
        <section className="w-full mx-auto max-w-7xl space-y-4 sm:space-y-6 md:space-y-8 px-3 sm:px-4 md:px-6 lg:px-8">
          <Link href="/explore" className="text-xs sm:text-sm font-medium text-orange-500 hover:text-orange-600 inline-block">
            ← Back to Explore
          </Link>

          <div className="grid gap-4 sm:gap-6 md:gap-8 grid-cols-1 lg:grid-cols-3 w-full">
            <RevealOnScroll className="space-y-3 sm:space-y-4 md:space-y-6 lg:col-span-2">
              {/* Image Gallery */}
              <PropertyImageGallery
                images={property.images || []}
                primaryImage={property.image}
                propertyTitle={property.title}
              />

              <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 md:p-6">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 md:gap-3">
                  <Badge variant="accent">{property.region}</Badge>
                  <Badge variant="primary">{property.type}</Badge>
                  <Badge variant={property.status === "Available" ? "success" : property.status === "Empty" ? "warning" : "error"}>
                    {property.status}
                  </Badge>
                </div>

                <h1 className="mt-2.5 sm:mt-3 md:mt-4 text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-slate-900 leading-tight\">{property.title}</h1>
                <p className="mt-1 sm:mt-1.5 md:mt-2 text-sm sm:text-base md:text-lg text-slate-600\">
                  {property.city}, {property.country}
                </p>

                <p className="mt-3 sm:mt-4 md:mt-5 leading-relaxed text-xs sm:text-sm md:text-base text-slate-700\">{property.description}</p>

                <div className="mt-3 sm:mt-4 md:mt-6 grid grid-cols-2 gap-2 sm:gap-3 md:gap-4 rounded-xl bg-slate-50 p-3 sm:p-4 md:p-5 text-xs sm:text-sm md:text-base text-slate-700 lg:grid-cols-4\">
                  <div>
                    <p className="text-slate-500 text-xs sm:text-xs md:text-sm\">Bedrooms</p>
                    <p className="font-semibold text-sm sm:text-base md:text-lg\">{property.bedrooms}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 text-xs sm:text-xs md:text-sm\">Bathrooms</p>
                    <p className="font-semibold text-sm sm:text-base md:text-lg\">{property.bathrooms}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 text-xs sm:text-xs md:text-sm\">Area</p>
                    <p className="font-semibold text-sm sm:text-base md:text-lg\">{property.areaSqft.toLocaleString()} sqft</p>
                  </div>
                  <div>
                    <p className="text-slate-500 text-xs sm:text-xs md:text-sm\">Price</p>
                    <p className="font-semibold text-sm sm:text-base md:text-lg\">{formatUsd(property.priceUsd)}</p>
                  </div>
                </div>

                <div className="mt-4 sm:mt-5 md:mt-6 lg:mt-8\">
                  <h2 className="text-base sm:text-lg md:text-xl font-bold text-slate-900\">Amenities</h2>
                  <div className="mt-2 sm:mt-3 md:mt-4 flex flex-wrap gap-1.5 sm:gap-2 md:gap-2\">
                    {property.amenities.map((item) => (
                      <span key={item} className="rounded-full bg-slate-900 px-2 sm:px-2.5 md:px-3 py-1 text-xs sm:text-xs md:text-sm font-semibold text-white\">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delayMs={120} className="space-y-3 sm:space-y-4 md:space-y-5\">
              <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 md:p-6\">
                <p className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-slate-500\">Application Type</p>
                <p className="mt-1.5 sm:mt-2 text-base sm:text-lg md:text-xl font-bold text-slate-900\">
                  {property.region === "US" ? "US Apartment Process" : "Abroad Apartment Process"}
                </p>
                <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm md:text-sm text-slate-600\">
                  Complete the guided form below. We will collect key information first,
                  then request document uploads securely after review.
                </p>
              </div>

              <DocumentIntakeForm property={property} />
            </RevealOnScroll>
          </div>
        </section>
      </main>
    </>
  );
}
