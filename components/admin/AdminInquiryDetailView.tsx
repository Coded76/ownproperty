"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/Button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/Card";
import type { Inquiry } from "@/lib/mock-data";

interface AdminInquiryDetailViewProps {
  inquiry: Inquiry;
  onStatusChange?: (inquiryId: string, newStatus: string) => Promise<void>;
}

const statusColors: Record<string, string> = {
  New: "bg-blue-100 text-blue-700",
  "Documents Pending": "bg-amber-100 text-amber-700",
  "Documents Submitted": "bg-emerald-100 text-emerald-700",
  Reviewed: "bg-slate-200 text-slate-700",
};

export function AdminInquiryDetailView({ inquiry, onStatusChange }: AdminInquiryDetailViewProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [adminNotes, setAdminNotes] = useState(inquiry.adminNotes || "");
  const [newStatus, setNewStatus] = useState(inquiry.progress);

  async function handleStatusUpdate() {
    if (onStatusChange) {
      setIsUpdating(true);
      try {
        await onStatusChange(inquiry.id, newStatus);
      } finally {
        setIsUpdating(false);
      }
    }
  }

  async function handleSaveNotes() {
    setIsUpdating(true);
    try {
      await fetch(`/api/inquiries/${inquiry.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminNotes }),
      });
    } finally {
      setIsUpdating(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-slate-200 pb-4">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">{inquiry.customerName}</h1>
            <p className="mt-1 text-sm text-slate-600">{inquiry.propertyTitle}</p>
          </div>
          <Link href="/admin/inquiries">
            <Button variant="ghost">← Back to Inquiries</Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content - 2 cols */}
        <div className="lg:col-span-2 space-y-6">
          {/* Contact Information */}
          <Card>
            <CardTitle>Contact Information</CardTitle>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-sm text-slate-600">Email</p>
                  <p className="font-semibold text-slate-900">{inquiry.email}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Phone</p>
                  <p className="font-semibold text-slate-900">{inquiry.phone}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Region</p>
                  <p className="font-semibold text-slate-900">{inquiry.region}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Payment Method</p>
                  <p className="font-semibold text-slate-900">{inquiry.paymentMethod || "—"}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Personal Information */}
          {(inquiry.dateOfBirth || inquiry.currentAddress) && (
            <Card>
              <CardTitle>Personal Information</CardTitle>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2">
                  {inquiry.dateOfBirth && (
                    <div>
                      <p className="text-sm text-slate-600">Date of Birth</p>
                      <p className="font-semibold text-slate-900">{inquiry.dateOfBirth}</p>
                    </div>
                  )}
                  {inquiry.currentAddress && (
                    <div>
                      <p className="text-sm text-slate-600">Current Address</p>
                      <p className="font-semibold text-slate-900">{inquiry.currentAddress}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Employment Information */}
          {(inquiry.employmentStatus || inquiry.employer || inquiry.annualIncome) && (
            <Card>
              <CardTitle>Employment Information</CardTitle>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2">
                  {inquiry.employmentStatus && (
                    <div>
                      <p className="text-sm text-slate-600">Employment Status</p>
                      <p className="font-semibold text-slate-900">{inquiry.employmentStatus}</p>
                    </div>
                  )}
                  {inquiry.employer && (
                    <div>
                      <p className="text-sm text-slate-600">Employer</p>
                      <p className="font-semibold text-slate-900">{inquiry.employer}</p>
                    </div>
                  )}
                  {inquiry.jobTitle && (
                    <div>
                      <p className="text-sm text-slate-600">Job Title</p>
                      <p className="font-semibold text-slate-900">{inquiry.jobTitle}</p>
                    </div>
                  )}
                  {inquiry.yearsEmployed && (
                    <div>
                      <p className="text-sm text-slate-600">Years Employed</p>
                      <p className="font-semibold text-slate-900">{inquiry.yearsEmployed}</p>
                    </div>
                  )}
                  {inquiry.annualIncome && (
                    <div className="sm:col-span-2">
                      <p className="text-sm text-slate-600">Annual Income</p>
                      <p className="font-semibold text-slate-900">{inquiry.annualIncome}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Household Information */}
          {(inquiry.householdSize || inquiry.dependents || inquiry.pets) && (
            <Card>
              <CardTitle>Household Information</CardTitle>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2">
                  {inquiry.householdSize && (
                    <div>
                      <p className="text-sm text-slate-600">Household Size</p>
                      <p className="font-semibold text-slate-900">{inquiry.householdSize}</p>
                    </div>
                  )}
                  {inquiry.dependents && (
                    <div>
                      <p className="text-sm text-slate-600">Dependents</p>
                      <p className="font-semibold text-slate-900">{inquiry.dependents}</p>
                    </div>
                  )}
                  {inquiry.pets && (
                    <div className="sm:col-span-2">
                      <p className="text-sm text-slate-600">Pets</p>
                      <p className="font-semibold text-slate-900">{inquiry.pets}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Rental History */}
          {(inquiry.rentalHistory || inquiry.previousRent || inquiry.reasonForMove) && (
            <Card>
              <CardTitle>Rental History</CardTitle>
              <CardContent>
                <div className="grid gap-4 sm:grid-cols-2">
                  {inquiry.rentalHistory && (
                    <div className="sm:col-span-2">
                      <p className="text-sm text-slate-600">Rental History</p>
                      <p className="font-semibold text-slate-900">{inquiry.rentalHistory}</p>
                    </div>
                  )}
                  {inquiry.previousRent && (
                    <div>
                      <p className="text-sm text-slate-600">Previous Rent</p>
                      <p className="font-semibold text-slate-900">{inquiry.previousRent}</p>
                    </div>
                  )}
                  {inquiry.reasonForMove && (
                    <div>
                      <p className="text-sm text-slate-600">Reason for Move</p>
                      <p className="font-semibold text-slate-900">{inquiry.reasonForMove}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Background Information */}
          {(inquiry.evictionHistory || inquiry.criminalHistory) && (
            <Card>
              <CardTitle>Background Information</CardTitle>
              <CardContent>
                <div className="space-y-4">
                  {inquiry.evictionHistory && (
                    <div>
                      <p className="text-sm text-slate-600">Eviction History</p>
                      <p className="font-semibold text-slate-900">{inquiry.evictionHistory}</p>
                    </div>
                  )}
                  {inquiry.criminalHistory && (
                    <div>
                      <p className="text-sm text-slate-600">Criminal History</p>
                      <p className="font-semibold text-slate-900">{inquiry.criminalHistory}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Documents */}
          {inquiry.documentsSubmitted && inquiry.documentsSubmitted.length > 0 && (
            <Card>
              <CardTitle>Submitted Documents</CardTitle>
              <CardContent>
                <ul className="space-y-2">
                  {inquiry.documentsSubmitted.map((doc, idx) => (
                    <li key={idx} className="flex items-center justify-between rounded-lg bg-slate-50 p-3">
                      <span className="text-sm text-slate-900 truncate">{doc}</span>
                      <a href={doc} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" variant="ghost">
                          View
                        </Button>
                      </a>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {/* Additional Notes */}
          {inquiry.message && (
            <Card>
              <CardTitle>Customer Message</CardTitle>
              <CardContent>
                <p className="text-slate-700 whitespace-pre-wrap">{inquiry.message}</p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar - 1 col */}
        <div className="space-y-6">
          {/* Status Management */}
          <Card>
            <CardTitle>Status Management</CardTitle>
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm text-slate-600 mb-2">Current Status</p>
                <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${statusColors[inquiry.progress] || "bg-slate-100 text-slate-700"}`}>
                  {inquiry.progress}
                </span>
              </div>

              <div>
                <label htmlFor="status-select" className="block text-sm text-slate-600 mb-2">
                  Update Status
                </label>
                <select
                  id="status-select"
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as "New" | "Documents Pending" | "Documents Submitted" | "Reviewed")}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  disabled={isUpdating}
                >
                  <option value="New">New</option>
                  <option value="Documents Pending">Documents Pending</option>
                  <option value="Documents Submitted">Documents Submitted</option>
                  <option value="Reviewed">Reviewed</option>
                </select>
              </div>

              <Button
                onClick={handleStatusUpdate}
                disabled={isUpdating || newStatus === inquiry.progress}
                className="w-full"
              >
                {isUpdating ? "Updating..." : "Update Status"}
              </Button>
            </CardContent>
          </Card>

          {/* Metadata */}
          <Card>
            <CardTitle>Information</CardTitle>
            <CardContent className="space-y-4 text-sm">
              <div>
                <p className="text-slate-600">Submitted</p>
                <p className="font-semibold text-slate-900">
                  {new Date(inquiry.submittedAt).toLocaleString()}
                </p>
              </div>
              {inquiry.lastUpdatedAt && (
                <div>
                  <p className="text-slate-600">Last Updated</p>
                  <p className="font-semibold text-slate-900">
                    {new Date(inquiry.lastUpdatedAt).toLocaleString()}
                  </p>
                </div>
              )}
              {(inquiry.viewCount ?? 0) > 0 && (
                <div>
                  <p className="text-slate-600">View Count</p>
                  <p className="font-semibold text-slate-900">{inquiry.viewCount}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Admin Notes */}
          <Card>
            <CardTitle>Admin Notes</CardTitle>
            <CardContent className="space-y-3">
              <textarea
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                placeholder="Add internal notes about this inquiry..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 resize-none"
                rows={5}
              />
              <Button onClick={handleSaveNotes} disabled={isUpdating} className="w-full">
                {isUpdating ? "Saving..." : "Save Notes"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
