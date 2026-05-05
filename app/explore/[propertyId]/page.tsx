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
      <main className="flex-1 bg-slate-50 py-6 sm:py-10">
        <section className="mx-auto max-w-7xl space-y-6 sm:space-y-8 px-4 sm:px-6 lg:px-8">
          <Link href="/explore" className="text-xs sm:text-sm font-medium text-orange-500 hover:text-orange-600">
            ← Back to Explore
          </Link>

          <div className="grid gap-6 sm:gap-8 lg:grid-cols-[1.25fr_0.9fr]">
            <RevealOnScroll className="space-y-6">
              {/* Image Gallery */}
              <PropertyImageGallery
                images={property.images || []}
                primaryImage={property.image}
                propertyTitle={property.title}
              />

              <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                  <Badge variant="accent">{property.region}</Badge>
                  <Badge variant="primary">{property.type}</Badge>
                  <Badge variant={property.status === "Available" ? "success" : property.status === "Empty" ? "warning" : "error"}>
                    {property.status}
                  </Badge>
                </div>

                <h1 className="mt-3 sm:mt-4 text-2xl sm:text-3xl md:text-4xl font-bold text-slate-900">{property.title}</h1>
                <p className="mt-1 sm:mt-2 text-base sm:text-lg text-slate-600">
                  {property.city}, {property.country}
                </p>

                <p className="mt-4 sm:mt-5 leading-relaxed text-sm sm:text-base text-slate-700">{property.description}</p>

                <div className="mt-4 sm:mt-6 grid grid-cols-2 gap-3 sm:gap-4 rounded-xl bg-slate-50 p-4 sm:p-5 text-xs sm:text-sm text-slate-700 md:grid-cols-4">
                  <div>
                    <p className="text-slate-500">Bedrooms</p>
                    <p className="font-semibold">{property.bedrooms}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Bathrooms</p>
                    <p className="font-semibold">{property.bathrooms}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Area</p>
                    <p className="font-semibold">{property.areaSqft.toLocaleString()} sqft</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Price</p>
                    <p className="font-semibold">{formatUsd(property.priceUsd)}</p>
                  </div>
                </div>

                <div className="mt-6">
                  <h2 className="text-xl font-bold text-slate-900">Amenities</h2>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {property.amenities.map((item) => (
                      <span key={item} className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delayMs={120} className="space-y-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">Application Type</p>
                <p className="mt-2 text-xl font-bold text-slate-900">
                  {property.region === "US" ? "US Apartment Process" : "Abroad Apartment Process"}
                </p>
                <p className="mt-2 text-sm text-slate-600">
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
