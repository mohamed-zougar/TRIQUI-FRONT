"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, ChevronLeft, Pencil, Upload, User } from "lucide-react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { authAPI } from "@/lib/api";

type AccountType = "individual" | "enterprise";

interface ProfileFormState {
  accountType: AccountType;
  role: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  profilePictureUrl: string;
  operatingCity: string;
  deliveryFocus: string;
  vehicleType: string;
  companyName: string;
  companyAddress: string;
  companyWebsite: string;
  companySize: string;
  averageDailyOrders: string;
  notificationsEnabled: boolean;
}

const emptyProfile: ProfileFormState = {
  accountType: "individual",
  role: "user",
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  dateOfBirth: "",
  profilePictureUrl: "",
  operatingCity: "",
  deliveryFocus: "",
  vehicleType: "",
  companyName: "",
  companyAddress: "",
  companyWebsite: "",
  companySize: "",
  averageDailyOrders: "",
  notificationsEnabled: true,
};

function mapApiUserToForm(user: any): ProfileFormState {
  return {
    accountType: user.accountType === "enterprise" ? "enterprise" : "individual",
    role: user.role || "user",
    firstName: user.firstName || "",
    lastName: user.lastName || "",
    email: user.email || "",
    phone: user.phone || "",
    dateOfBirth: user.dateOfBirth ? String(user.dateOfBirth).slice(0, 10) : "",
    profilePictureUrl: user.profilePictureUrl || "",
    operatingCity: user.operatingCity || "",
    deliveryFocus: user.deliveryFocus || "",
    vehicleType: user.vehicleType || "",
    companyName: user.companyName || "",
    companyAddress: user.companyAddress || "",
    companyWebsite: user.companyWebsite || "",
    companySize: user.companySize || "",
    averageDailyOrders:
      user.averageDailyOrders === null || user.averageDailyOrders === undefined
        ? ""
        : String(user.averageDailyOrders),
    notificationsEnabled: user.notificationsEnabled !== false,
  };
}

export default function ProfilePage() {
  const router = useRouter();
  const [form, setForm] = useState<ProfileFormState>(emptyProfile);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const displayName = useMemo(() => {
    if (form.accountType === "enterprise" && form.companyName.trim()) {
      return form.companyName.trim();
    }
    return `${form.firstName} ${form.lastName}`.trim() || "Your Profile";
  }, [form.accountType, form.companyName, form.firstName, form.lastName]);

  const loadProfile = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");
      setSuccess("");

      const token = authAPI.getToken();
      if (!token) {
        router.replace("/login");
        return;
      }

      const res = await authAPI.getProfile();
      setForm(mapApiUserToForm(res.user));
    } catch (err: any) {
      setError(err.message || "Unable to load profile.");
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const onChange = (field: keyof ProfileFormState, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handlePictureSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === "string" ? reader.result : "";
      onChange("profilePictureUrl", content);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    // Defensive guard: never submit profile updates unless user is explicitly in edit mode.
    if (!isEditing) {
      return;
    }

    setError("");
    setSuccess("");
    setIsSaving(true);

    try {
      const payload: any = {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone,
        dateOfBirth: form.dateOfBirth || null,
        profilePictureUrl: form.profilePictureUrl || null,
        operatingCity: form.operatingCity || null,
        deliveryFocus: form.deliveryFocus || null,
        notificationsEnabled: form.notificationsEnabled,
      };

      if (form.accountType === "individual") {
        payload.vehicleType = form.vehicleType || null;
      } else {
        payload.companyName = form.companyName;
        payload.companyAddress = form.companyAddress;
        payload.companyWebsite = form.companyWebsite || null;
        payload.companySize = form.companySize || null;
        payload.averageDailyOrders = form.averageDailyOrders || null;
      }

      const res = await authAPI.updateProfile(payload);
      setForm(mapApiUserToForm(res.user));
      setIsEditing(false);
      setSuccess("Profile updated successfully.");
    } catch (err: any) {
      setError(err.message || "Unable to update profile.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = async () => {
    setIsEditing(false);
    setSuccess("");
    await loadProfile();
  };

  const handleStartEditing = () => {
    setError("");
    setSuccess("");
    setIsEditing(true);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-triqiRed" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-[#F8FAFC]">
      <div className="bg-white px-5 pt-5 pb-4 border-b border-gray-100 flex items-center justify-between">
        <button
          type="button"
          onClick={() => router.back()}
          className="text-triqiRed p-1"
          aria-label="Back"
        >
          <ChevronLeft size={24} />
        </button>

        <h1 className="text-lg font-bold text-gray-900">My Profile</h1>

        <button
          type="button"
          onClick={() => {
            if (isEditing) {
              handleCancel();
              return;
            }
            handleStartEditing();
          }}
          className="text-triqiRed p-1"
          aria-label="Toggle edit mode"
        >
          <Pencil size={18} />
        </button>
      </div>

      <form onSubmit={handleSave} className="overflow-y-auto p-5 space-y-5">
        <section className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <div className="flex flex-col items-center">
            <div className="w-24 h-24 rounded-full border-2 border-triqiRed overflow-hidden bg-gray-100 flex items-center justify-center">
              {form.profilePictureUrl ? (
                <img src={form.profilePictureUrl} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <User className="text-gray-400" size={34} />
              )}
            </div>

            {isEditing && (
              <label className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-triqiRed cursor-pointer">
                <Upload size={14} />
                Change Picture
                <input type="file" className="hidden" accept="image/*" onChange={handlePictureSelect} />
              </label>
            )}

            <h2 className="mt-4 text-2xl font-extrabold text-gray-900 text-center">{displayName}</h2>
            <p className="text-sm text-gray-500 mt-1 inline-flex items-center gap-1">
              {form.accountType === "enterprise" ? <Building2 size={14} /> : <User size={14} />}
              {form.accountType === "enterprise" ? "Enterprise" : "Individual"}
              <span className="mx-1">•</span>
              <span className="capitalize">{form.role}</span>
            </p>
          </div>
        </section>

        <section className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h3 className="text-sm font-extrabold text-gray-500 uppercase mb-3">Account Information</h3>
          <Input
            label={form.accountType === "enterprise" ? "Contact First Name" : "First Name"}
            value={form.firstName}
            onChange={(e) => onChange("firstName", e.target.value)}
            disabled={!isEditing || isSaving}
            required
          />
          <Input
            label={form.accountType === "enterprise" ? "Contact Last Name" : "Last Name"}
            value={form.lastName}
            onChange={(e) => onChange("lastName", e.target.value)}
            disabled={!isEditing || isSaving}
            required
          />
          <Input
            label="Phone"
            value={form.phone}
            onChange={(e) => onChange("phone", e.target.value)}
            disabled={!isEditing || isSaving}
            required
          />
          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => onChange("email", e.target.value)}
            disabled={!isEditing || isSaving}
          />
          <Input
            label="Date of Birth"
            type="date"
            value={form.dateOfBirth}
            onChange={(e) => onChange("dateOfBirth", e.target.value)}
            disabled={!isEditing || isSaving || form.accountType === "enterprise"}
          />
          <Input
            label="City / Wilaya"
            value={form.operatingCity}
            onChange={(e) => onChange("operatingCity", e.target.value)}
            disabled={!isEditing || isSaving}
          />
          <Input
            label="Delivery Focus"
            value={form.deliveryFocus}
            onChange={(e) => onChange("deliveryFocus", e.target.value)}
            disabled={!isEditing || isSaving}
          />
        </section>

        {form.accountType === "individual" ? (
          <section className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <h3 className="text-sm font-extrabold text-gray-500 uppercase mb-3">Driver Details</h3>
            <Input
              label="Vehicle Type"
              value={form.vehicleType}
              onChange={(e) => onChange("vehicleType", e.target.value)}
              disabled={!isEditing || isSaving}
            />
          </section>
        ) : (
          <section className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <h3 className="text-sm font-extrabold text-gray-500 uppercase mb-3">Enterprise Details</h3>
            <Input
              label="Company Name"
              value={form.companyName}
              onChange={(e) => onChange("companyName", e.target.value)}
              disabled={!isEditing || isSaving}
              required
            />
            <div className="flex flex-col mb-4">
              <label className="text-sm font-semibold text-gray-700 mb-1 ml-1">Company Address</label>
              <textarea
                className="bg-[#F1F3F5] rounded-xl px-4 py-3 text-gray-900 placeholder-gray-400 font-medium min-h-24"
                value={form.companyAddress}
                onChange={(e) => onChange("companyAddress", e.target.value)}
                disabled={!isEditing || isSaving}
                required
              />
            </div>
            <Input
              label="Company Website"
              type="url"
              value={form.companyWebsite}
              onChange={(e) => onChange("companyWebsite", e.target.value)}
              disabled={!isEditing || isSaving}
            />
            <Input
              label="Company Size"
              value={form.companySize}
              onChange={(e) => onChange("companySize", e.target.value)}
              disabled={!isEditing || isSaving}
            />
            <Input
              label="Average Daily Orders"
              type="number"
              value={form.averageDailyOrders}
              onChange={(e) => onChange("averageDailyOrders", e.target.value)}
              disabled={!isEditing || isSaving}
              min={0}
            />
          </section>
        )}

        <section className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
          <h3 className="text-sm font-extrabold text-gray-500 uppercase mb-3">Preferences</h3>
          <label className="flex items-center gap-3 text-sm font-medium text-gray-700">
            <input
              type="checkbox"
              checked={form.notificationsEnabled}
              onChange={(e) => onChange("notificationsEnabled", e.target.checked)}
              disabled={!isEditing || isSaving}
            />
            Enable notifications
          </label>
        </section>

        {error && (
          <div className="text-red-600 bg-red-50 text-sm font-semibold rounded-xl px-4 py-3">{error}</div>
        )}

        {success && !isEditing && (
          <div className="text-green-700 bg-green-50 text-sm font-semibold rounded-xl px-4 py-3">{success}</div>
        )}

        <div className="pb-6 space-y-3">
          {isEditing ? (
            <>
              <Button type="submit" variant="primary" disabled={isSaving}>
                {isSaving ? "Saving..." : "Save Changes"}
              </Button>
              <Button type="button" variant="secondary" onClick={handleCancel} disabled={isSaving}>
                Cancel
              </Button>
            </>
          ) : (
            <Button
              type="button"
              variant="primary"
              onClick={(e) => {
                e.preventDefault();
                handleStartEditing();
              }}
            >
              Edit Profile
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
