"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Property, formatUsd } from "@/lib/mock-data";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/Card";
import { Button } from "@/components/Button";

interface PropertyFiltersProps {
  properties: Property[];
}

export function PropertyFilters({ properties }: PropertyFiltersProps) {
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState<"All" | "US" | "Abroad">("All");
  const [type, setType] = useState<"All" | Property["type"]>("All");

  const filtered = useMemo(() => {
    return properties.filter((property) => {
      const regionMatch = region === "All" || property.region === region;
      const typeMatch = type === "All" || property.type === type;
      const query = search.trim().toLowerCase();
      const searchMatch =
        query.length === 0 ||
        property.title.toLowerCase().includes(query) ||
        property.city.toLowerCase().includes(query) ||
        property.country.toLowerCase().includes(query) ||
        (property.zipcode ?? "").toLowerCase().includes(query);
      return regionMatch && typeMatch && searchMatch;
    });
  }, [properties, search, region, type]);

  return (
    <div className="space-y-8">
      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 md:grid-cols-4">
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by city, country, zip code, or property name"
          className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-700 outline-none ring-orange-200 transition focus:ring-2"
        />

        <select
          value={region}
          onChange={(event) => setRegion(event.target.value as "All" | "US" | "Abroad")}
          className="rounded-lg border border-slate-300 px-4 py-2.5 text-slate-700 outline-none ring-orange-200 transition focus:ring-2"
        >
          <option value="All">All Regions</option>
          <option value="US">US Apartments</option>
          <option value="Abroad">Abroad Apartments</option>
        </select>

        <select
          value={type}
          onChange={(event) => setType(event.target.value as "All" | Property["type"])}
          className="rounded-lg border border-slate-300 px-4 py-2.5 text-slate-700 outline-none ring-orange-200 transition focus:ring-2"
        >
          <option value="All">All Property Types</option>
          <option value="Apartment">Apartment</option>
          <option value="Villa">Villa</option>
          <option value="Townhouse">Townhouse</option>
          <option value="Penthouse">Penthouse</option>
        </select>

        <div className="rounded-lg bg-slate-900 px-4 py-2.5 text-white">
          <p className="text-xs uppercase tracking-wide text-slate-300">Matches</p>
          <p className="text-xl font-semibold">{filtered.length}</p>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent>
            <CardTitle className="text-2xl">No properties found</CardTitle>
            <CardDescription>
              Try adjusting your filters or search term to discover more listings.
            </CardDescription>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((property) => (
            <Card key={property.id} hover className="overflow-hidden p-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={property.image} alt={property.title} className="h-52 w-full object-cover" />
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wider text-orange-500">
                    {property.region} • {property.type}
                  </p>
                  <p className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                    {property.status}
                  </p>
                </div>

                <CardTitle className="mt-2 text-xl">{property.title}</CardTitle>
                <CardDescription className="line-clamp-2">{property.description}</CardDescription>

                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
                  <span>{property.bedrooms} Beds</span>
                  <span>{property.bathrooms} Baths</span>
                  <span>{property.areaSqft.toLocaleString()} sqft</span>
                  {property.zipcode && (
                    <span className="font-mono text-xs text-slate-400">ZIP {property.zipcode}</span>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <p className="text-xl font-semibold text-slate-900">{formatUsd(property.priceUsd)}</p>
                  <Link href={`/explore/${property.slug}`}>
                    <Button size="sm">View Details</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
