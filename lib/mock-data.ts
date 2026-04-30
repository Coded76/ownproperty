export type PropertyRegion = "US" | "Abroad";
export type PropertyStatus = "Available" | "Empty" | "Sold";

export interface Property {
  id: string;
  title: string;
  slug: string;
  city: string;
  country: string;
  zipcode?: string;
  region: PropertyRegion;
  type: "Apartment" | "Villa" | "Townhouse" | "Penthouse";
  bedrooms: number;
  bathrooms: number;
  areaSqft: number;
  priceUsd: number;
  image: string;
  images?: string[];
  status: PropertyStatus;
  featured?: boolean;
  description: string;
  amenities: string[];
}

export interface Inquiry {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  propertyTitle: string;
  region: PropertyRegion;
  submittedAt: string;
  lastUpdatedAt?: string;
  progress: "New" | "Documents Pending" | "Documents Submitted" | "Reviewed";
  paymentMethod?: string;
  // Personal Information
  dateOfBirth?: string;
  ssn?: string;
  currentAddress?: string;
  // Employment Information
  employmentStatus?: string;
  employer?: string;
  jobTitle?: string;
  yearsEmployed?: string;
  annualIncome?: string;
  // Rental History
  rentalHistory?: string;
  previousRent?: string;
  reasonForMove?: string;
  // Household Information
  householdSize?: number;
  dependents?: number;
  pets?: string;
  // Background
  evictionHistory?: string;
  criminalHistory?: string;
  // Additional Information
  message?: string;
  additionalNotes?: string;
  // Document Tracking
  documentsSubmitted?: string[];
  documentsChecklist?: string[];
  // Admin Management
  adminNotes?: string;
  assignedTo?: string;
  viewedBy?: string[];
  viewCount?: number;
}

export const properties: Property[] = [
  {
    id: "p-1001",
    slug: "manhattan-riverside-penthouse",
    title: "Manhattan Riverside Penthouse",
    city: "New York",
    country: "USA",
    zipcode: "10001",
    region: "US",
    type: "Penthouse",
    bedrooms: 4,
    bathrooms: 3,
    areaSqft: 2850,
    priceUsd: 2350000,
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=80",
    status: "Available",
    featured: true,
    description:
      "Premium skyline penthouse with floor-to-ceiling windows, private terrace, and concierge services.",
    amenities: ["Gym", "Concierge", "Private Terrace", "Smart Home", "Parking"],
  },
  {
    id: "p-1002",
    slug: "austin-lakeside-townhouse",
    title: "Austin Lakeside Townhouse",
    city: "Austin",
    country: "USA",
    zipcode: "78701",
    region: "US",
    type: "Townhouse",
    bedrooms: 3,
    bathrooms: 2,
    areaSqft: 1920,
    priceUsd: 520000,
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=80",
    status: "Available",
    description:
      "Family-friendly townhouse close to tech district with modern interiors and a calm residential vibe.",
    amenities: ["Backyard", "Community Pool", "EV Charger", "Security"],
  },
  {
    id: "p-1003",
    slug: "toronto-uptown-apartment",
    title: "Toronto Uptown Apartment",
    city: "Toronto",
    country: "Canada",
    zipcode: "M5H 2N2",
    region: "Abroad",
    type: "Apartment",
    bedrooms: 2,
    bathrooms: 2,
    areaSqft: 1240,
    priceUsd: 468000,
    image: "https://images.unsplash.com/photo-1480074568708-e7b720bb3f09?auto=format&fit=crop&w=1400&q=80",
    status: "Available",
    featured: true,
    description:
      "Elegant apartment in a high-demand district with nearby transit and coworking spaces.",
    amenities: ["Doorman", "Rooftop Lounge", "Transit Access", "Pet Friendly"],
  },
  {
    id: "p-1004",
    slug: "dubai-marina-villa",
    title: "Dubai Marina Waterfront Villa",
    city: "Dubai",
    country: "UAE",
    zipcode: "00000",
    region: "Abroad",
    type: "Villa",
    bedrooms: 5,
    bathrooms: 5,
    areaSqft: 4100,
    priceUsd: 1780000,
    image: "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1400&q=80",
    status: "Available",
    description:
      "Luxury waterfront villa with private pool and marina access in one of Dubai's prime areas.",
    amenities: ["Private Pool", "Waterfront", "Security", "Home Automation"],
  },
  {
    id: "p-1005",
    slug: "berlin-central-loft",
    title: "Berlin Central Contemporary Loft",
    city: "Berlin",
    country: "Germany",
    zipcode: "10115",
    region: "Abroad",
    type: "Apartment",
    bedrooms: 2,
    bathrooms: 1,
    areaSqft: 1090,
    priceUsd: 395000,
    image: "https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=1400&q=80",
    status: "Empty",
    description:
      "Minimal loft with premium finishes and quick access to cultural districts and startup hubs.",
    amenities: ["Elevator", "Balcony", "Storage", "Bicycle Room"],
  },
  {
    id: "p-1006",
    slug: "lagos-ikoyi-skyview",
    title: "Lagos Ikoyi Skyview Apartment",
    city: "Lagos",
    country: "Nigeria",
    zipcode: "100001",
    region: "Abroad",
    type: "Apartment",
    bedrooms: 3,
    bathrooms: 3,
    areaSqft: 1650,
    priceUsd: 355000,
    image: "https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1400&q=80",
    status: "Available",
    description:
      "High-end apartment with uninterrupted city views and close access to business and leisure districts.",
    amenities: ["Backup Power", "Gym", "Security", "Parking"],
  },
];

export const initialInquiries: Inquiry[] = [
  {
    id: "inq-001",
    customerName: "Amina Yusuf",
    email: "amina.y@example.com",
    phone: "+234 803 000 1100",
    propertyTitle: "Toronto Uptown Apartment",
    region: "Abroad",
    submittedAt: "2026-04-20",
    progress: "Documents Pending",
  },
  {
    id: "inq-002",
    customerName: "Michael Stone",
    email: "m.stone@example.com",
    phone: "+1 917 444 8822",
    propertyTitle: "Manhattan Riverside Penthouse",
    region: "US",
    submittedAt: "2026-04-21",
    progress: "Documents Submitted",
  },
  {
    id: "inq-003",
    customerName: "Zainab Bello",
    email: "zainab.b@example.com",
    phone: "+234 810 445 1919",
    propertyTitle: "Dubai Marina Waterfront Villa",
    region: "Abroad",
    submittedAt: "2026-04-22",
    progress: "New",
  },
];

export const usDocumentChecklist = [
  "International Passport",
  "Visa or Residence Permit (if available)",
  "Government ID backup",
  "Employment Contract or Offer Letter",
  "Payslips (last 3-6 months)",
  "Bank Statements (last 3-6 months)",
  "Credit Report / Score Evidence",
  "Guarantor Details (if required)",
  "Proof of Funds for Deposit and Initial Rent",
  "Completed Rental Application Form",
  "SSN or approved alternative documentation",
];

export const abroadDocumentChecklist = [
  "International Passport",
  "Visa / Entry Permit",
  "National ID backup",
  "Employment Contract / Income Letter",
  "Payslips and Bank Statements (3-6 months)",
  "Previous Landlord Reference",
  "Credit Report or Equivalent",
  "Guarantor Information (where required)",
  "Proof of Funds for upfront payments",
  "Application and Personal Declaration Form",
  "Country-specific documents (e.g., UK Right-to-Rent, Germany SCHUFA, Canada SIN where required)",
];

export function formatUsd(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}
