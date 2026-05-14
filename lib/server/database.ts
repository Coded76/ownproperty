import "server-only";

import bcrypt from "bcryptjs";
import { type Inquiry, type Property } from "@/lib/mock-data";
import { prisma } from "@/lib/server/prisma";

export type UserRole = "customer" | "admin";

export interface UserRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
}

export interface InquiryRecord extends Inquiry {
  propertyId?: string;
  message?: string;
}

interface NewUserInput {
  fullName: string;
  email: string;
  phone?: string;
  password: string;
}

interface NewPropertyInput {
  title: string;
  city: string;
  country: string;
  zipcode?: string;
  region: Property["region"];
  type: Property["type"];
  bedrooms: number;
  bathrooms: number;
  areaSqft: number;
  priceUsd: number;
  image: string;
  images?: string[];
  status: Property["status"];
  featured?: boolean;
  description: string;
  amenities: string[];
}

interface NewInquiryInput {
  customerName: string;
  email: string;
  phone: string;
  propertyTitle: string;
  region: Property["region"];
  propertyId?: string;
  message?: string;
  paymentMethod?: string;
}

interface PropertyFilters {
  region?: Property["region"];
  status?: Property["status"];
  search?: string;
  featured?: boolean;
  limit?: number;
}

let seedStarted = false;
let seedPromise: Promise<void> | null = null;

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

function isObjectId(value: string) {
  return /^[a-f\d]{24}$/i.test(value);
}

function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

  return slug || `property-${Date.now()}`;
}

type PropertyStatusValue = "Available" | "UnderReview" | "Sold";
type InquiryProgressValue = "New" | "DocumentsPending" | "DocumentsSubmitted" | "Reviewed";

function toPropertyStatus(value: Property["status"]): PropertyStatusValue {
  if (value === "Empty") return "UnderReview";
  if (value === "Sold") return "Sold";
  return "Available";
}

function fromPropertyStatus(value: PropertyStatusValue): Property["status"] {
  if (value === "UnderReview") return "Empty";
  if (value === "Sold") return "Sold";
  return "Available";
}

function toInquiryProgress(value: InquiryRecord["progress"]): InquiryProgressValue {
  if (value === "Documents Pending") return "DocumentsPending";
  if (value === "Documents Submitted") return "DocumentsSubmitted";
  if (value === "Reviewed") return "Reviewed";
  return "New";
}

function fromInquiryProgress(value: InquiryProgressValue): InquiryRecord["progress"] {
  if (value === "DocumentsPending") return "Documents Pending";
  if (value === "DocumentsSubmitted") return "Documents Submitted";
  if (value === "Reviewed") return "Reviewed";
  return "New";
}

function formatSubmittedDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

function mapUser(user: {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  passwordHash: string;
  role: string;
  createdAt: Date;
}): UserRecord {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone ?? "",
    passwordHash: user.passwordHash,
    role: user.role === "admin" ? "admin" : "customer",
    createdAt: user.createdAt.toISOString(),
  };
}

function mapProperty(property: {
  id: string;
  slug: string;
  title: string;
  city: string;
  country: string;
  zipcode: string | null;
  region: "US" | "Abroad";
  type: "Apartment" | "Villa" | "Townhouse" | "Penthouse";
  bedrooms: number;
  bathrooms: number;
  areaSqft: number;
  priceUsd: number;
  image: string;
  images?: string[];
  status: PropertyStatusValue;
  featured: boolean;
  description: string;
  amenities: string[];
}): Property {
  return {
    id: property.id,
    slug: property.slug,
    title: property.title,
    city: property.city,
    country: property.country,
    zipcode: property.zipcode ?? undefined,
    region: property.region,
    type: property.type,
    bedrooms: property.bedrooms,
    bathrooms: property.bathrooms,
    areaSqft: property.areaSqft,
    priceUsd: property.priceUsd,
    image: property.image,
    images: property.images,
    status: fromPropertyStatus(property.status),
    featured: property.featured,
    description: property.description,
    amenities: property.amenities,
  };
}

function mapInquiry(inquiry: {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  propertyTitle: string;
  region: "US" | "Abroad";
  submittedAt: Date;
  progress: InquiryProgressValue;
  message: string | null;
  paymentMethod: string | null;
  propertyId: string | null;
}): InquiryRecord {
  return {
    id: inquiry.id,
    customerName: inquiry.customerName,
    email: inquiry.email,
    phone: inquiry.phone,
    propertyTitle: inquiry.propertyTitle,
    region: inquiry.region,
    submittedAt: formatSubmittedDate(inquiry.submittedAt),
    progress: fromInquiryProgress(inquiry.progress),
    message: inquiry.message ?? "",
    paymentMethod: inquiry.paymentMethod ?? undefined,
    propertyId: inquiry.propertyId ?? undefined,
  };
}

async function ensureSeeded() {
  if (seedStarted) {
    return;
  }

  if (!seedPromise) {
    seedPromise = Promise.resolve().then(() => {
      seedStarted = true;
    });
  }

  await seedPromise;
}

export async function getUserByEmail(email: string) {
  await ensureSeeded();
  const user = await prisma.user.findUnique({
    where: {
      email: normalizeEmail(email),
    },
  });

  return user ? mapUser(user) : null;
}

export async function createCustomerUser(input: NewUserInput) {
  await ensureSeeded();

  const email = normalizeEmail(input.email);
  const existingUser = await prisma.user.findUnique({ where: { email } });

  if (existingUser) {
    throw new Error("An account with this email already exists.");
  }

  const user = await prisma.user.create({
    data: {
      fullName: input.fullName.trim(),
      email,
      phone: input.phone?.trim() ?? "",
      passwordHash: await bcrypt.hash(input.password, 10),
      role: "customer",
    },
  });

  return mapUser(user);
}

export async function authenticateUser(email: string, password: string) {
  const user = await getUserByEmail(email);
  if (!user) {
    return null;
  }

  const isMatch = await bcrypt.compare(password, user.passwordHash);
  if (!isMatch) {
    return null;
  }

  return user;
}

export async function listProperties(filters: PropertyFilters = {}) {
  await ensureSeeded();

  const where: {
    region?: Property["region"];
    status?: PropertyStatusValue;
    featured?: boolean;
    OR?: Array<
      | { title: { contains: string } }
      | { city: { contains: string } }
      | { country: { contains: string } }
      | { zipcode: { contains: string } }
    >;
  } = {};

  if (filters.region) {
    where.region = filters.region;
  }

  if (filters.status) {
    where.status = toPropertyStatus(filters.status);
  }

  if (typeof filters.featured === "boolean") {
    where.featured = filters.featured;
  }

  if (filters.search) {
    where.OR = [
      { title: { contains: filters.search } },
      { city: { contains: filters.search } },
      { country: { contains: filters.search } },
      { zipcode: { contains: filters.search } },
    ];
  }

  const properties = await prisma.property.findMany({
    where,
    orderBy: { createdAt: "desc" },
    take: filters.limit && filters.limit > 0 ? filters.limit : undefined,
  });

  return properties.map(mapProperty);
}

export async function getPropertyByIdOrSlug(propertyId: string) {
  await ensureSeeded();

  const property = await prisma.property.findFirst({
    where: isObjectId(propertyId)
      ? { OR: [{ id: propertyId }, { slug: propertyId }] }
      : { slug: propertyId },
  });

  return property ? mapProperty(property) : null;
}

export async function createProperty(input: NewPropertyInput) {
  await ensureSeeded();

  const baseSlug = slugify(input.title);
  let slug = baseSlug;
  let suffix = 2;

  while (await prisma.property.findUnique({ where: { slug } })) {
    slug = `${baseSlug}-${suffix}`;
    suffix += 1;
  }

  const property = await prisma.property.create({
    data: {
      slug,
      title: input.title.trim(),
      city: input.city.trim(),
      country: input.country.trim(),
      zipcode: input.zipcode?.trim() || null,
      region: input.region,
      type: input.type,
      bedrooms: input.bedrooms,
      bathrooms: input.bathrooms,
      areaSqft: input.areaSqft,
      priceUsd: input.priceUsd,
      image: input.image.trim(),
      images: input.images ?? [],
      status: toPropertyStatus(input.status),
      featured: input.featured ?? false,
      description: input.description.trim(),
      amenities: input.amenities,
    },
  });

  return mapProperty(property);
}

export async function updateProperty(propertyId: string, updates: Partial<NewPropertyInput>) {
  await ensureSeeded();

  const current = await prisma.property.findFirst({
    where: isObjectId(propertyId)
      ? { OR: [{ id: propertyId }, { slug: propertyId }] }
      : { slug: propertyId },
  });

  if (!current) {
    return null;
  }

  let nextSlug = current.slug;

  if (updates.title && updates.title.trim() !== current.title) {
    const baseSlug = slugify(updates.title);
    nextSlug = baseSlug;
    let suffix = 2;

    while (true) {
      const duplicate = await prisma.property.findUnique({ where: { slug: nextSlug } });
      if (!duplicate || duplicate.id === current.id) {
        break;
      }
      nextSlug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }
  }

  const updated = await prisma.property.update({
    where: { id: current.id },
    data: {
      slug: nextSlug,
      title: updates.title?.trim(),
      city: updates.city?.trim(),
      country: updates.country?.trim(),
      zipcode: updates.zipcode?.trim(),
      region: updates.region,
      type: updates.type,
      bedrooms: updates.bedrooms,
      bathrooms: updates.bathrooms,
      areaSqft: updates.areaSqft,
      priceUsd: updates.priceUsd,
      image: updates.image?.trim(),
      images: updates.images,
      status: updates.status ? toPropertyStatus(updates.status) : undefined,
      featured: updates.featured,
      description: updates.description?.trim(),
      amenities: updates.amenities,
    },
  });

  return mapProperty(updated);
}

export async function deleteProperty(propertyId: string) {
  await ensureSeeded();

  const current = await prisma.property.findFirst({
    where: isObjectId(propertyId)
      ? { OR: [{ id: propertyId }, { slug: propertyId }] }
      : { slug: propertyId },
  });

  if (!current) {
    return false;
  }

  await prisma.property.delete({ where: { id: current.id } });
  return true;
}

export async function listInquiries(progress?: InquiryRecord["progress"], limit?: number) {
  await ensureSeeded();

  const rows = await prisma.inquiry.findMany({
    where: progress ? { progress: toInquiryProgress(progress) } : undefined,
    orderBy: { submittedAt: "desc" },
    take: limit && limit > 0 ? limit : undefined,
  });

  return rows.map(mapInquiry);
}

export async function createInquiry(input: NewInquiryInput) {
  await ensureSeeded();

  const propertyId = input.propertyId && isObjectId(input.propertyId) ? input.propertyId : null;

  const inquiry = await prisma.inquiry.create({
    data: {
      customerName: input.customerName.trim(),
      email: normalizeEmail(input.email),
      phone: input.phone.trim(),
      propertyTitle: input.propertyTitle.trim(),
      propertyId,
      region: input.region,
      progress: "New",
      message: input.message?.trim() ?? "",
      paymentMethod: input.paymentMethod?.trim() ?? null,
    },
  });

  return mapInquiry(inquiry);
}
