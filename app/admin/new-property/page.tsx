"use client";

import { FormEvent, useEffect, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { Header } from "@/components";
import { Button } from "@/components/Button";
import { RevealOnScroll } from "@/components/RevealOnScroll";

type NewPropertyState = {
  title: string;
  city: string;
  country: string;
  region: "US" | "Abroad";
  type: "Apartment" | "Villa" | "Townhouse" | "Penthouse";
  bedrooms: string;
  bathrooms: string;
  areaSqft: string;
  priceUsd: string;
  image: string;
  description: string;
  amenities: string;
  status: "Available" | "Empty" | "Sold";
};

const initialState: NewPropertyState = {
  title: "",
  city: "",
  country: "",
  region: "US",
  type: "Apartment",
  bedrooms: "",
  bathrooms: "",
  areaSqft: "",
  priceUsd: "",
  image: "",
  description: "",
  amenities: "",
  status: "Available",
};

export default function NewPropertyPage() {
  const [form, setForm] = useState<NewPropertyState>(initialState);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl);
      }
    };
  }, [imagePreviewUrl]);

  async function uploadImage(file: File) {
    const uploadData = new FormData();
    uploadData.append("file", file);

    const uploadResponse = await fetch("/api/uploads/property-image", {
      method: "POST",
      body: uploadData,
    });

    const uploadPayload = (await uploadResponse.json()) as {
      data?: { imageUrl?: string };
      error?: string;
    };

    if (!uploadResponse.ok || !uploadPayload.data?.imageUrl) {
      throw new Error(uploadPayload.error ?? "Could not upload image.");
    }

    return uploadPayload.data.imageUrl;
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaved(false);
    setSaving(true);

    try {
      let imageUrl = form.image;

      if (selectedImage) {
        setUploadingImage(true);
        imageUrl = await uploadImage(selectedImage);
      }

      if (!imageUrl) {
        setError("Please select a property image before saving.");
        return;
      }

      const response = await fetch("/api/properties", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: form.title,
          city: form.city,
          country: form.country,
          region: form.region,
          type: form.type,
          bedrooms: Number(form.bedrooms),
          bathrooms: Number(form.bathrooms),
          areaSqft: Number(form.areaSqft),
          priceUsd: Number(form.priceUsd),
          image: imageUrl,
          status: form.status,
          description: form.description,
          amenities: form.amenities
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean),
        }),
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(payload.error ?? "Could not save property.");
        return;
      }

      setSaved(true);
      setForm(initialState);
      setSelectedImage(null);
      setImagePreviewUrl("");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setUploadingImage(false);
      setSaving(false);
    }
  }

  function setField<K extends keyof NewPropertyState>(key: K, value: NewPropertyState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <>
      <Header isAuthenticated userRole="admin" />
      <main className="flex-1 bg-slate-50 py-10">
        <section className="mx-auto max-w-5xl space-y-6 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-orange-500">Admin</p>
              <h1 className="text-3xl font-bold text-slate-900">Add New Property</h1>
            </div>
            <Link href="/admin" className="text-sm font-semibold text-orange-500 hover:text-orange-600">
              ← Back to Dashboard
            </Link>
          </div>

          <RevealOnScroll>
            <form onSubmit={onSubmit} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Property Title" required>
                <input
                  required
                  value={form.title}
                  onChange={(event) => setField("title", event.target.value)}
                  className="input"
                />
              </Field>
              <Field label="Region">
                <select
                  value={form.region}
                  onChange={(event) => setField("region", event.target.value as "US" | "Abroad")}
                  className="input"
                >
                  <option value="US">US</option>
                  <option value="Abroad">Abroad</option>
                </select>
              </Field>
              <Field label="City" required>
                <input required value={form.city} onChange={(event) => setField("city", event.target.value)} className="input" />
              </Field>
              <Field label="Country" required>
                <input
                  required
                  value={form.country}
                  onChange={(event) => setField("country", event.target.value)}
                  className="input"
                />
              </Field>
              <Field label="Property Type">
                <select
                  value={form.type}
                  onChange={(event) => setField("type", event.target.value as NewPropertyState["type"])}
                  className="input"
                >
                  <option value="Apartment">Apartment</option>
                  <option value="Villa">Villa</option>
                  <option value="Townhouse">Townhouse</option>
                  <option value="Penthouse">Penthouse</option>
                </select>
              </Field>
              <Field label="Status">
                <select
                  value={form.status}
                  onChange={(event) => setField("status", event.target.value as NewPropertyState["status"])}
                  className="input"
                >
                  <option value="Available">Available</option>
                  <option value="Empty">Empty</option>
                  <option value="Sold">Sold</option>
                </select>
              </Field>
              <Field label="Bedrooms" required>
                <input
                  required
                  type="number"
                  min={0}
                  value={form.bedrooms}
                  onChange={(event) => setField("bedrooms", event.target.value)}
                  className="input"
                />
              </Field>
              <Field label="Bathrooms" required>
                <input
                  required
                  type="number"
                  min={0}
                  value={form.bathrooms}
                  onChange={(event) => setField("bathrooms", event.target.value)}
                  className="input"
                />
              </Field>
              <Field label="Area (sqft)" required>
                <input
                  required
                  type="number"
                  min={0}
                  value={form.areaSqft}
                  onChange={(event) => setField("areaSqft", event.target.value)}
                  className="input"
                />
              </Field>
              <Field label="Price (USD)" required>
                <input
                  required
                  type="number"
                  min={0}
                  value={form.priceUsd}
                  onChange={(event) => setField("priceUsd", event.target.value)}
                  className="input"
                />
              </Field>
              <Field label="Property Image" required>
                <div className="space-y-3">
                  <input
                    required
                    type="file"
                    accept="image/*"
                    onChange={(event) => {
                      const file = event.target.files?.[0] ?? null;
                      if (imagePreviewUrl) {
                        URL.revokeObjectURL(imagePreviewUrl);
                      }
                      setSelectedImage(file);
                      setImagePreviewUrl(file ? URL.createObjectURL(file) : "");
                      setField("image", "");
                    }}
                    className="block w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-700 file:mr-4 file:rounded-md file:border-0 file:bg-orange-500 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-orange-400"
                  />
                  <p className="text-xs text-slate-500">
                    Select an image file and it will be uploaded to Cloudinary automatically when you save the property.
                  </p>
                  {imagePreviewUrl && (
                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={imagePreviewUrl} alt="Selected property preview" className="h-44 w-full rounded-lg object-cover" />
                    </div>
                  )}
                </div>
              </Field>
              <Field label="Amenities (comma separated)">
                <input
                  value={form.amenities}
                  onChange={(event) => setField("amenities", event.target.value)}
                  className="input"
                />
              </Field>
            </div>

            <Field label="Description" required>
              <textarea
                required
                rows={4}
                value={form.description}
                onChange={(event) => setField("description", event.target.value)}
                className="input"
              />
            </Field>

            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Submitting creates a real listing through the API.</p>
              <Button type="submit" isLoading={saving || uploadingImage}>
                Save Property
              </Button>
            </div>

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}
            </form>
          </RevealOnScroll>

          {saved && (
            <RevealOnScroll delayMs={100}>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800">
                Property saved successfully.
              </div>
            </RevealOnScroll>
          )}
        </section>
      </main>
    </>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-slate-700">
        {label} {required ? "*" : ""}
      </span>
      {children}
    </label>
  );
}
