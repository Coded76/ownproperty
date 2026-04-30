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
  image: string; // Primary image
  images: string[]; // Additional images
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
  images: [],
  description: "",
  amenities: "",
  status: "Available",
};

export default function NewPropertyPage() {
  const [form, setForm] = useState<NewPropertyState>(initialState);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    return () => {
      imagePreviews.forEach((preview) => {
        URL.revokeObjectURL(preview);
      });
    };
  }, [imagePreviews]);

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

  async function uploadMultipleImages(files: File[]): Promise<string[]> {
    const uploadedUrls: string[] = [];
    
    for (const file of files) {
      try {
        const url = await uploadImage(file);
        uploadedUrls.push(url);
      } catch (err) {
        throw new Error(`Failed to upload image: ${err instanceof Error ? err.message : "Unknown error"}`);
      }
    }
    
    return uploadedUrls;
  }

  function handleImageSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

    setSelectedImages((prev) => [...prev, ...files]);

    // Create previews
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          setImagePreviews((prev) => [...prev, e.target?.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  }

  function removeImage(index: number) {
    setSelectedImages((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => {
      URL.revokeObjectURL(prev[index]);
      return prev.filter((_, i) => i !== index);
    });
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaved(false);
    setSaving(true);

    try {
      let primaryImageUrl = form.image;
      let additionalImageUrls: string[] = form.images;

      // Upload new images if selected
      if (selectedImages.length > 0) {
        setUploadingImages(true);
        const uploadedUrls = await uploadMultipleImages(selectedImages);
        
        // First uploaded image becomes primary if no primary image set
        if (!primaryImageUrl && uploadedUrls.length > 0) {
          primaryImageUrl = uploadedUrls[0];
          additionalImageUrls = uploadedUrls.slice(1);
        } else {
          additionalImageUrls = uploadedUrls;
        }
      }

      if (!primaryImageUrl) {
        setError("Please upload at least one property image.");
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
          image: primaryImageUrl,
          images: additionalImageUrls,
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
      setSelectedImages([]);
      setImagePreviews([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error. Please try again.");
    } finally {
      setUploadingImages(false);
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
              <Field label="Property Images" required>
                <div className="space-y-3">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageSelect}
                    className="block w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-700 file:mr-4 file:rounded-md file:border-0 file:bg-orange-500 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-orange-400"
                  />
                  <p className="text-xs text-slate-500">
                    Select one or more images. The first image will be the primary/featured image for the property listing.
                  </p>

                  {/* Image Previews Grid */}
                  {imagePreviews.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-slate-700">
                        {imagePreviews.length} image{imagePreviews.length !== 1 ? "s" : ""} selected
                      </p>
                      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                        {imagePreviews.map((preview, index) => (
                          <div key={index} className="group relative overflow-hidden rounded-lg border-2 border-slate-200">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={preview}
                              alt={`Preview ${index + 1}`}
                              className="h-24 w-full object-cover"
                            />

                            {/* Primary Badge */}
                            {index === 0 && (
                              <div className="absolute top-1 left-1 bg-orange-500 text-white px-2 py-1 rounded text-xs font-semibold">
                                Primary
                              </div>
                            )}

                            {/* Remove Button */}
                            <button
                              type="button"
                              onClick={() => removeImage(index)}
                              className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200 opacity-0 group-hover:opacity-100"
                              aria-label={`Remove image ${index + 1}`}
                            >
                              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        ))}
                      </div>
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
              <Button type="submit" isLoading={saving || uploadingImages}>
                {uploadingImages ? "Uploading images..." : "Save Property"}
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
