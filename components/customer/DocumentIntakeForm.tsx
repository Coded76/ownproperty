"use client";

import { FormEvent, useMemo, useRef, useState } from "react";
import { Property } from "@/lib/mock-data";
import { Button } from "@/components/Button";

interface DocumentIntakeFormProps {
  property: Property;
}

interface FormErrors {
  [key: string]: string;
}

const wizardSteps = [
  "Personal Info",
  "Current Address",
  "Employment",
  "Household",
  "Rental History",
  "Background",
  "Payment",
  "Review & Consent",
] as const;

const paymentMethods = ["Cash App", "Zelle", "Apple Pay", "Bitcoin", "Wire Transfer"] as const;

function FormField({
  label,
  name,
  type = "text",
  required = false,
  placeholder,
  defaultValue,
  className = "",
  rows,
  options,
  errors,
  min,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  defaultValue?: string;
  className?: string;
  rows?: number;
  options?: { label: string; value: string }[];
  errors?: FormErrors;
  min?: string | number;
}) {
  const error = errors?.[name];
  const isTextarea = type === "textarea";
  const isSelect = type === "select";

  return (
    <div className={className}>
      <label htmlFor={name} className="block text-sm font-medium text-slate-700 mb-1">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      {isTextarea ? (
        <textarea
          id={name}
          name={name}
          required={required}
          placeholder={placeholder}
          defaultValue={defaultValue}
          rows={rows || 3}
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 ${
            error ? "border-red-500" : "border-slate-300"
          }`}
        />
      ) : isSelect ? (
        <select
          id={name}
          name={name}
          required={required}
          defaultValue={defaultValue}
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 ${
            error ? "border-red-500" : "border-slate-300"
          }`}
        >
          <option value="">Select an option...</option>
          {options?.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={name}
          name={name}
          type={type}
          required={required}
          placeholder={placeholder}
          defaultValue={defaultValue}
          min={min}
          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 ${
            error ? "border-red-500" : "border-slate-300"
          }`}
        />
      )}
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
}

export function DocumentIntakeForm({ property }: DocumentIntakeFormProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const formRef = useRef<HTMLFormElement | null>(null);

  const progressPercent = (currentStep / wizardSteps.length) * 100;

  function validateCurrentStep(): boolean {
    const form = formRef.current;
    if (!form) return false;

    const newErrors: FormErrors = {};
    const stepFields = form.querySelectorAll(
      `[data-step="${currentStep}"] input[required], [data-step="${currentStep}"] select[required], [data-step="${currentStep}"] textarea[required]`
    );

    let isValid = true;
    stepFields.forEach((field) => {
      const element = field as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
      if (!element.value.trim()) {
        newErrors[element.name] = `${element.labels?.[0]?.textContent || "This field"} is required`;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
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
      const payload = {
        customerName: String(formData.get("fullLegalName") ?? "").trim(),
        email: String(formData.get("email") ?? "").trim(),
        phone: String(formData.get("phoneNumber") ?? "").trim(),
        propertyTitle: property.title,
        propertyId: property.id,
        region: property.region,
        dateOfBirth: String(formData.get("dateOfBirth") ?? "").trim() || undefined,
        ssn: String(formData.get("identityNumber") ?? "").trim() || undefined,
        currentAddress: String(formData.get("currentAddress") ?? "").trim() || undefined,
        employmentStatus: String(formData.get("employmentStatus") ?? "").trim() || undefined,
        employer: String(formData.get("employerName") ?? "").trim() || undefined,
        jobTitle: String(formData.get("jobTitle") ?? "").trim() || undefined,
        yearsEmployed: String(formData.get("lengthOfEmployment") ?? "").trim() || undefined,
        annualIncome: String(formData.get("monthlyIncome") ?? "").trim() || undefined,
        householdSize: String(formData.get("householdSize") ?? "").trim() || undefined,
        dependents: String(formData.get("dependents") ?? "").trim() || undefined,
        pets: String(formData.get("pets") ?? "").trim() || undefined,
        rentalHistory: String(formData.get("previousAddresses") ?? "").trim() || undefined,
        previousRent: String(formData.get("monthlyRentPaid") ?? "").trim() || undefined,
        reasonForMove: String(formData.get("reasonForLeaving") ?? "").trim() || undefined,
        evictionHistory: String(formData.get("evictionHistory") ?? "").trim() || undefined,
        criminalHistory: String(formData.get("criminalHistory") ?? "").trim() || undefined,
        paymentMethod: String(formData.get("paymentMethod") ?? "").trim() || undefined,
        message: String(formData.get("additionalNotes") ?? "").trim() || undefined,
      };

      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 sm:p-6 md:p-8 text-center">
        <div className="mb-3 sm:mb-4 flex justify-center">
          <div className="rounded-full bg-emerald-100 p-2 sm:p-3">
            <svg className="h-5 sm:h-6 w-5 sm:w-6 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
          </div>
        </div>
        <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-emerald-800">Application Submitted!</h3>
        <p className="mt-1.5 sm:mt-2 text-xs sm:text-sm md:text-base text-emerald-700 max-w-md mx-auto">
          Your rental application has been received. Our team will review your information and send further instructions within 24 hours.
        </p>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} className="w-full space-y-4 sm:space-y-6 rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 md:p-6 lg:p-8">
      {/* Header */}
      <div className="space-y-1 sm:space-y-2">
        <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-slate-900">Apply for {property.title}</h2>
        <p className="text-xs sm:text-sm md:text-base text-slate-600">Complete this application step-by-step. Takes about 10-15 minutes.</p>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2 sm:space-y-3">
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
          <div 
            className="h-full bg-gradient-to-r from-orange-500 to-orange-400 transition-all duration-300" 
            style={{ width: `${progressPercent}%` }} 
          />
        </div>
        <div className="w-full flex gap-1.5 sm:gap-2 overflow-x-auto pb-1.5 sm:pb-2">
          {wizardSteps.map((label, index) => {
            const stepNumber = index + 1;
            const active = stepNumber === currentStep;
            const done = stepNumber < currentStep;
            return (
              <button
                key={label}
                type="button"
                onClick={() => { if (done) setCurrentStep(stepNumber); }}
                className={`whitespace-nowrap rounded-full px-2 sm:px-3 py-1 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-slate-900 text-white"
                    : done
                      ? "bg-emerald-100 text-emerald-700 cursor-pointer hover:bg-emerald-200"
                      : "bg-slate-100 text-slate-500"
                }`}
              >
                {stepNumber}. {label}
              </button>
            );
          })}
        </div>
        <p className="text-xs sm:text-sm text-slate-600\">Step {currentStep} of {wizardSteps.length}</p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-2.5 sm:p-3 md:p-4 text-red-700 text-xs sm:text-sm">
          <p className="font-semibold">{error}</p>
        </div>
      )}

      {/* Step 1: Personal Info */}
      {currentStep === 1 && (
        <section data-step="1" className="space-y-3 sm:space-y-4">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-2 sm:mb-4">Personal Information</h3>
            <div className="grid gap-2.5 sm:gap-3 md:gap-4 grid-cols-1 md:grid-cols-2">
              <FormField label="Full Legal Name" name="fullLegalName" required errors={errors} className="md:col-span-2" />
              <FormField label="Date of Birth" name="dateOfBirth" type="date" required errors={errors} />
              <FormField label="Email Address" name="email" type="email" required errors={errors} />
              <FormField label="Phone Number" name="phoneNumber" type="tel" required errors={errors} />
            </div>
          </div>
        </section>
      )}

      {/* Step 2: Current Address */}
      {currentStep === 2 && (
        <section data-step="2" className="space-y-3 sm:space-y-4">
          <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-2 sm:mb-4\">Where Do You Live Now?</h3>
          <FormField label="Current Address" name="currentAddress" required errors={errors} />
        </section>
      )}

      {/* Step 3: Employment */}
      {currentStep === 3 && (
        <section data-step="3" className="space-y-3 sm:space-y-4">
          <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-2 sm:mb-4\">Employment Information</h3>
          <div className="grid gap-2.5 sm:gap-3 md:gap-4 grid-cols-1 md:grid-cols-2">
            <FormField 
              label="Employment Status" 
              name="employmentStatus" 
              type="select" 
              required 
              errors={errors}
              options={[
                { label: "Full-time", value: "Full-time" },
                { label: "Part-time", value: "Part-time" },
                { label: "Self-employed", value: "Self-employed" },
                { label: "Retired", value: "Retired" },
                { label: "Student", value: "Student" },
              ]}
            />
            <FormField label="Employer Name" name="employerName" errors={errors} />
            <FormField label="Job Title" name="jobTitle" errors={errors} />
            <FormField label="Years of Employment" name="lengthOfEmployment" placeholder="e.g. 2 years 4 months" errors={errors} />
            <FormField label="Monthly Income (USD)" name="monthlyIncome" type="number" className="md:col-span-2" errors={errors} />
          </div>
        </section>
      )}

      {/* Step 4: Household */}
      {currentStep === 4 && (
        <section data-step="4" className="space-y-3 sm:space-y-4">
          <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-2 sm:mb-4">Household Information</h3>
          <div className="grid gap-2.5 sm:gap-3 md:gap-4 grid-cols-1 md:grid-cols-3">
            <FormField label="Household Size" name="householdSize" type="number" min="1" errors={errors} />
            <FormField label="Number of Dependents" name="dependents" type="number" min="0" errors={errors} />
            <FormField label="Pets" name="pets" placeholder="e.g. 2 cats, 1 dog" errors={errors} />
          </div>
        </section>
      )}

      {/* Step 5: Rental History */}
      {currentStep === 5 && (
        <section data-step="5" className="space-y-3 sm:space-y-4">
          <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-2 sm:mb-4">Rental History</h3>
          <div className="grid gap-2.5 sm:gap-3 md:gap-4">
            <FormField 
              label="Previous Addresses (past 5 years)" 
              name="previousAddresses" 
              type="textarea" 
              rows={3}
              errors={errors} 
            />
            <FormField label="Previous Monthly Rent (USD)" name="monthlyRentPaid" type="number" errors={errors} />
            <FormField label="Reason for Leaving Previous Place" name="reasonForLeaving" errors={errors} />
          </div>
        </section>
      )}

      {/* Step 6: Background */}
      {currentStep === 6 && (
        <section data-step="6" className="space-y-3 sm:space-y-4">
          <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-2 sm:mb-4">Background Information</h3>
          <div className="space-y-3 sm:space-y-4">
            <FormField 
              label="Eviction History" 
              name="evictionHistory" 
              type="select"
              errors={errors}
              options={[
                { label: "No evictions", value: "None" },
                { label: "1 eviction", value: "1" },
                { label: "2 or more evictions", value: "2+" },
              ]}
            />
            <FormField 
              label="Criminal History" 
              name="criminalHistory" 
              type="select"
              errors={errors}
              options={[
                { label: "No criminal record", value: "None" },
                { label: "Yes, I have a criminal record", value: "Yes" },
              ]}
            />
          </div>
        </section>
      )}

      {/* Step 7: Payment */}
      {currentStep === 7 && (
        <section data-step="7" className="space-y-3 sm:space-y-4">
          <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-2 sm:mb-4">Payment Method</h3>
          <FormField 
            label="Preferred Payment Method" 
            name="paymentMethod" 
            type="select" 
            required
            errors={errors}
            options={paymentMethods.map(method => ({ label: method, value: method }))}
          />
          <div className="rounded-lg bg-blue-50 p-2.5 sm:p-3 md:p-4 text-xs sm:text-sm text-blue-700">
            <p className="font-semibold mb-1.5 sm:mb-2">Application Fee</p>
            <p>A screening fee of $25-$75 may apply (typical in the US). This covers background and credit checks.</p>
          </div>
        </section>
      )}

      {/* Step 8: Review */}
      {currentStep === 8 && (
        <section data-step="8" className="space-y-3 sm:space-y-4">
          <h3 className="text-base sm:text-lg font-bold text-slate-900 mb-2 sm:mb-4">Review & Consent</h3>
          <div className="space-y-2.5 sm:space-y-3 rounded-lg bg-slate-50 p-2.5 sm:p-3 md:p-4">
            <label className="flex gap-2.5 sm:gap-3 cursor-pointer">
              <input type="checkbox" name="consentBackground" required className="mt-1" />
              <span className="text-xs sm:text-sm text-slate-700">
                I consent to background and credit checks for this application
              </span>
            </label>
            <label className="flex gap-2.5 sm:gap-3 cursor-pointer">
              <input type="checkbox" name="consentDataSharing" required className="mt-1" />
              <span className="text-xs sm:text-sm text-slate-700">
                I understand my information will be shared with the landlord and screening company
              </span>
            </label>
            <label className="flex gap-2.5 sm:gap-3 cursor-pointer">
              <input type="checkbox" name="consentAccuracy" required className="mt-1" />
              <span className="text-xs sm:text-sm text-slate-700">
                I certify that all information provided is accurate and complete
              </span>
            </label>
          </div>

          <FormField 
            label="Additional Notes or Messages" 
            name="additionalNotes" 
            type="textarea" 
            rows={4}
            placeholder="Anything else the landlord should know? (optional)"
            errors={errors} 
          />
        </section>
      )}

      {/* Navigation Buttons */}
      <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 pt-3 sm:pt-4">
        <Button
          type="button"
          onClick={goBack}
          disabled={currentStep === 1 || submitting}
          variant="ghost"
          className="text-xs sm:text-sm md:text-base w-full sm:w-auto"
        >
          ← Previous
        </Button>
        <div className="flex-1 hidden sm:block" />
        {currentStep < wizardSteps.length ? (
          <Button
            type="button"
            onClick={goNext}
            disabled={submitting}
            className="text-xs sm:text-sm md:text-base w-full sm:w-auto"
          >
            Next →
          </Button>
        ) : (
          <Button
            type="submit"
            disabled={submitting}
            className="text-xs sm:text-sm md:text-base w-full sm:w-auto"
          >
            {submitting ? "Submitting..." : "Submit Application"}
          </Button>
        )}
      </div>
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
