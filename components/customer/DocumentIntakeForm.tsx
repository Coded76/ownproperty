"use client";

import { FormEvent, useMemo, useRef, useState } from "react";
import { abroadDocumentChecklist, Property, usDocumentChecklist } from "@/lib/mock-data";
import { Button } from "@/components/Button";

interface DocumentIntakeFormProps {
  property: Property;
}

const wizardSteps = [
  "Personal",
  "Rental History",
  "Employment",
  "Background",
  "Household",
  "Payment",
  "Consent",
] as const;

const paymentMethods = ["Cash App", "Zelle", "Apple Pay", "Bitcoin", "Wire Transfer"] as const;

export function DocumentIntakeForm({ property }: DocumentIntakeFormProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const formRef = useRef<HTMLFormElement | null>(null);

  const checklist = useMemo(() => {
    return property.region === "US" ? usDocumentChecklist : abroadDocumentChecklist;
  }, [property.region]);

  const progressPercent = (currentStep / wizardSteps.length) * 100;

  function validateCurrentStep() {
    const form = formRef.current;
    if (!form) return false;

    const stepFields = form.querySelectorAll(
      `[data-step="${currentStep}"] input, [data-step="${currentStep}"] select, [data-step="${currentStep}"] textarea`
    );

    for (const field of stepFields) {
      const element = field as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
      if (!element.checkValidity()) {
        element.reportValidity();
        return false;
      }
    }

    return true;
  }

  function goNext() {
    if (!validateCurrentStep()) return;
    setCurrentStep((prev) => Math.min(wizardSteps.length, prev + 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goBack() {
    setCurrentStep((prev) => Math.max(1, prev - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!validateCurrentStep()) return;

    setError("");
    setSubmitting(true);

    try {
      const formData = new FormData(event.currentTarget);
      const paymentMethod = String(formData.get("paymentMethod") ?? "").trim();
      const additionalNotes = String(formData.get("additionalNotes") ?? "").trim();
      const payload = {
        customerName: String(formData.get("fullLegalName") ?? "").trim(),
        email: String(formData.get("email") ?? "").trim(),
        phone: String(formData.get("phoneNumber") ?? "").trim(),
        propertyTitle: property.title,
        propertyId: property.id,
        region: property.region,
        paymentMethod: paymentMethod || undefined,
        message: additionalNotes || undefined,
      };

      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const responseBody = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(responseBody.error ?? "Could not submit your application.");
        return;
      }

      setSubmitted(true);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
        <h3 className="text-2xl font-bold text-emerald-800">Application Submitted Successfully</h3>
        <p className="mt-2 text-emerald-700">
          Your rental application has been received. Our team will review your information,
          run screening checks based on your consent, and send secure document upload
          instructions within 24 hours.
        </p>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6">
      <div className="space-y-3">
        <h3 className="text-2xl font-bold text-slate-900">Apartment Application Wizard</h3>
        <p className="text-sm text-slate-600">
          Step-by-step application flow. All required fields are validated before moving forward.
        </p>

        <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm text-orange-800">
          Application Fee Notice: most U.S. landlords charge a non-refundable screening fee between $20 and $75.
        </div>

        <div className="space-y-2">
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
            <div className="h-full rounded-full bg-linear-to-r from-orange-500 to-orange-400 transition-all duration-300" style={{ width: `${progressPercent}%` }} />
          </div>
          <div className="flex flex-wrap gap-2">
            {wizardSteps.map((label, index) => {
              const stepNumber = index + 1;
              const active = stepNumber === currentStep;
              const done = stepNumber < currentStep;
              return (
                <span
                  key={label}
                  className={`rounded-full px-3 py-1 text-xs font-semibold tracking-wide ${
                    active
                      ? "bg-slate-900 text-white"
                      : done
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {stepNumber}. {label}
                </span>
              );
            })}
          </div>
        </div>
      </div>

      {currentStep === 1 && (
        <section data-step="1" className="wizard-panel space-y-4 rounded-xl border border-slate-200 p-4">
          <h4 className="text-lg font-bold text-slate-900">1. Basic Personal Information</h4>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Full Legal Name" required className="md:col-span-2"><input required name="fullLegalName" className="input" /></Field>
            <Field label="Date of Birth" required><input required type="date" name="dateOfBirth" className="input" /></Field>
            <Field label="Phone Number" required><input required name="phoneNumber" className="input" /></Field>
            <Field label="Email" required><input required type="email" name="email" className="input" /></Field>
            <Field label={property.region === "US" ? "Social Security Number (SSN)" : "National ID / Equivalent"} required><input required name="identityNumber" className="input" /></Field>
            <Field label="Driver's License or ID Number" required className="md:col-span-2"><input required name="driversLicenseOrId" className="input" /></Field>
          </div>
        </section>
      )}

      {currentStep === 2 && (
        <section data-step="2" className="wizard-panel space-y-4 rounded-xl border border-slate-200 p-4">
          <h4 className="text-lg font-bold text-slate-900">2. Rental History</h4>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Current Address" required className="md:col-span-2"><input required name="currentAddress" className="input" /></Field>
            <Field label="Previous Addresses (past 2-5 years)" required className="md:col-span-2"><textarea required rows={3} name="previousAddresses" className="input" /></Field>
            <Field label="Landlord / Property Manager Name" required><input required name="landlordName" className="input" /></Field>
            <Field label="Landlord Contact Details" required><input required name="landlordContact" className="input" /></Field>
            <Field label="Monthly Rent Paid (USD)" required><input required type="number" min={0} name="monthlyRentPaid" className="input" /></Field>
            <Field label="Reason for Leaving" required><input required name="reasonForLeaving" className="input" /></Field>
          </div>
        </section>
      )}

      {currentStep === 3 && (
        <section data-step="3" className="wizard-panel space-y-4 rounded-xl border border-slate-200 p-4">
          <h4 className="text-lg font-bold text-slate-900">3. Employment and Income</h4>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Current Employer Name" required><input required name="employerName" className="input" /></Field>
            <Field label="Job Title" required><input required name="jobTitle" className="input" /></Field>
            <Field label="Employer Contact Info" required><input required name="employerContact" className="input" /></Field>
            <Field label="Length of Employment" required><input required name="lengthOfEmployment" className="input" placeholder="e.g. 2 years 4 months" /></Field>
            <Field label="Monthly Income (USD)" required><input required type="number" min={0} name="monthlyIncome" className="input" /></Field>
            <Field label="Annual Income (USD)" required><input required type="number" min={0} name="annualIncome" className="input" /></Field>
            <Field label="Additional Income Sources (Optional)" className="md:col-span-2"><textarea rows={3} name="additionalIncome" className="input" /></Field>
          </div>
        </section>
      )}

      {currentStep === 4 && (
        <section data-step="4" className="wizard-panel space-y-4 rounded-xl border border-slate-200 p-4">
          <h4 className="text-lg font-bold text-slate-900">4. Financial and Background Information</h4>
          <div className="space-y-4">
            <Field label="Bank Details (Optional)"><textarea rows={2} name="bankDetails" className="input" placeholder="Bank name and last 4 digits only" /></Field>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="History of Evictions?" required><select required name="evictionHistory" className="input"><option value="">Select</option><option value="No">No</option><option value="Yes">Yes</option></select></Field>
              <Field label="History of Bankruptcies?" required><select required name="bankruptcyHistory" className="input"><option value="">Select</option><option value="No">No</option><option value="Yes">Yes</option></select></Field>
            </div>
            <Field label="Criminal Background Disclosure" required><textarea required rows={3} name="criminalDisclosure" className="input" /></Field>
            <label className="flex items-start gap-3 rounded-lg border border-slate-200 p-3"><input required type="checkbox" name="creditHistoryConsent" className="mt-1" /><span className="text-sm text-slate-700">I consent to credit and background checks for this rental application.</span></label>
          </div>
        </section>
      )}

      {currentStep === 5 && (
        <section data-step="5" className="wizard-panel space-y-4 rounded-xl border border-slate-200 p-4">
          <h4 className="text-lg font-bold text-slate-900">5. Occupants, Pets, and Vehicles</h4>
          <Field label="Occupants (full name, relationship, age)" required><textarea required rows={4} name="occupantsInfo" className="input" placeholder="Example: Jane Doe - Spouse - 31" /></Field>
          <div className="rounded-lg border border-slate-200 p-4">
            <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-500">Pets (If Allowed)</p>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Pet Type"><input name="petType" className="input" placeholder="Dog, Cat, etc." /></Field>
              <Field label="Breed"><input name="petBreed" className="input" /></Field>
              <Field label="Size"><input name="petSize" className="input" placeholder="Small, Medium, Large" /></Field>
              <Field label="Number of Pets"><input type="number" min={0} defaultValue={0} name="petCount" className="input" /></Field>
              <Field label="Vaccination Status" className="md:col-span-2"><input name="petVaccinationStatus" className="input" /></Field>
            </div>
          </div>
          <div className="rounded-lg border border-slate-200 p-4">
            <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-500">Vehicle Information</p>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Vehicle Make"><input name="vehicleMake" className="input" /></Field>
              <Field label="Vehicle Model"><input name="vehicleModel" className="input" /></Field>
              <Field label="Year"><input type="number" min={1900} name="vehicleYear" className="input" /></Field>
              <Field label="License Plate Number"><input name="licensePlateNumber" className="input" /></Field>
            </div>
          </div>
        </section>
      )}

      {currentStep === 6 && (
        <section data-step="6" className="wizard-panel space-y-4 rounded-xl border border-slate-200 p-4">
          <h4 className="text-lg font-bold text-slate-900">6. Payment Method</h4>
          <p className="text-sm text-slate-600">
            Select how you would like to pay rent. Your choice will be shared with the property manager.
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" data-step="6">
            {paymentMethods.map((method) => (
              <label
                key={method}
                className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-4 transition-colors hover:border-orange-400 hover:bg-orange-50 has-[:checked]:border-orange-500 has-[:checked]:bg-orange-50"
              >
                <input
                  required
                  type="radio"
                  name="paymentMethod"
                  value={method}
                  className="accent-orange-500"
                />
                <span className="font-semibold text-slate-800">{method}</span>
              </label>
            ))}
          </div>
        </section>
      )}

      {currentStep === 7 && (
        <section data-step="7" className="wizard-panel space-y-4 rounded-xl border border-slate-200 p-4">
          <h4 className="text-lg font-bold text-slate-900">7. Documents, Authorization, and Signature</h4>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">Required Documents ({property.region} Application)</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-700">
              {checklist.map((item) => (<li key={item} className="flex gap-2"><span className="mt-0.5 text-orange-500">●</span><span>{item}</span></li>))}
            </ul>
          </div>
          <label className="flex items-start gap-3 rounded-lg border border-slate-200 p-3"><input required type="checkbox" name="consentBackgroundCheck" className="mt-1" /><span className="text-sm text-slate-700">I consent to background and credit checks.</span></label>
          <label className="flex items-start gap-3 rounded-lg border border-slate-200 p-3"><input required type="checkbox" name="agreeAccurateInformation" className="mt-1" /><span className="text-sm text-slate-700">I confirm that the information provided is true and accurate.</span></label>
          <label className="flex items-start gap-3 rounded-lg border border-orange-200 bg-orange-50 p-3"><input required type="checkbox" name="applicationFeeAcknowledged" className="mt-1" /><span className="text-sm text-orange-800">I understand the application fee is non-refundable and typically ranges from $20 to $75.</span></label>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Applicant Signature (Type Full Name)" required><input required name="signature" className="input" /></Field>
            <Field label="Signature Date" required><input required type="date" name="signatureDate" className="input" /></Field>
          </div>
          <Field label="Additional Notes (Optional)"><textarea rows={4} name="additionalNotes" className="input" placeholder="Any final notes you want the property team to know." /></Field>
        </section>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <Button type="button" variant="ghost" disabled={currentStep === 1} onClick={goBack}>Back</Button>
        {currentStep < wizardSteps.length ? (
          <Button type="button" onClick={goNext}>Continue</Button>
        ) : (
          <Button type="submit" isLoading={submitting} size="lg">Submit Application</Button>
        )}
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
    </form>
  );
}

function Field({
  label,
  required,
  className,
  children,
}: {
  label: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={className}>
      <span className="mb-1 block text-sm font-medium text-slate-700">
        {label} {required ? "*" : ""}
      </span>
      {children}
    </label>
  );
}
