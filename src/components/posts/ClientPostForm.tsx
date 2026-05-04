"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { PhotoUploader } from "@/components/posts/PhotoUploader";
import { ApiError, type ClientPost } from "@/lib/api";
import { WILAYAS } from "@/lib/wilayas";

export interface ClientPostFormValues {
  origin_wilaya: string;
  destination: string;
  description: string;
  weight: string;
  volume: string;
  phone: string;
  delivery_date: string;
  image: string | null;
}

const EMPTY: ClientPostFormValues = {
  origin_wilaya: "",
  destination: "",
  description: "",
  weight: "",
  volume: "",
  phone: "",
  delivery_date: "",
  image: null,
};

export function clientPostToFormValues(post: ClientPost): ClientPostFormValues {
  return {
    origin_wilaya: post.origin_wilaya || "",
    destination: post.destination || "",
    description: post.description || "",
    weight: post.weight !== null ? String(post.weight) : "",
    volume: post.volume !== null ? String(post.volume) : "",
    phone: post.phone || "",
    delivery_date: post.delivery_date ? post.delivery_date.slice(0, 10) : "",
    image: post.image,
  };
}

export interface ClientPostFormProps {
  initialValues?: Partial<ClientPostFormValues>;
  defaultPhone?: string | null;
  submitLabel: string;
  onSubmit: (values: {
    origin_wilaya: string;
    destination: string;
    description: string;
    weight: number;
    volume: number;
    phone: string;
    delivery_date: string | null;
    image: string | null;
  }) => Promise<void>;
  onCancel?: () => void;
}

export function ClientPostForm({
  initialValues,
  defaultPhone,
  submitLabel,
  onSubmit,
  onCancel,
}: ClientPostFormProps) {
  const [values, setValues] = useState<ClientPostFormValues>({
    ...EMPTY,
    ...initialValues,
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (defaultPhone && !values.phone) {
      setValues((prev) => ({ ...prev, phone: defaultPhone }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultPhone]);

  const set = <K extends keyof ClientPostFormValues>(key: K, value: ClientPostFormValues[K]) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const isValid = useMemo(() => {
    return Boolean(
      values.origin_wilaya.trim() &&
        values.destination.trim() &&
        values.origin_wilaya !== values.destination &&
        values.description.trim() &&
        values.weight &&
        Number(values.weight) > 0 &&
        values.volume &&
        Number(values.volume) > 0 &&
        values.phone.trim()
    );
  }, [values]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (!isValid) {
      setError("Fill in all required fields. Origin and destination must be different.");
      return;
    }
    setIsSubmitting(true);
    try {
      await onSubmit({
        origin_wilaya: values.origin_wilaya,
        destination: values.destination,
        description: values.description.trim(),
        weight: Number(values.weight),
        volume: Number(values.volume),
        phone: values.phone.trim(),
        delivery_date: values.delivery_date || null,
        image: values.image,
      });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to save the request.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-5 lg:grid-cols-2">
      <Card>
        <CardHeader title="Shipment" description="What needs to be delivered." />
        <div className="mt-5 grid gap-4">
          <Textarea
            label="Description"
            placeholder="Describe what you are sending (size, fragile items, etc.)."
            value={values.description}
            onChange={(event) => set("description", event.target.value)}
            required
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Weight"
              type="number"
              inputMode="decimal"
              min={0}
              step="0.1"
              rightAddon="kg"
              value={values.weight}
              onChange={(event) => set("weight", event.target.value)}
              required
            />
            <Input
              label="Volume"
              type="number"
              inputMode="decimal"
              min={0}
              step="0.1"
              rightAddon="m³"
              value={values.volume}
              onChange={(event) => set("volume", event.target.value)}
              required
            />
          </div>
          <div>
            <span className="text-sm font-medium text-[var(--color-fg-secondary)]">
              Photo (optional)
            </span>
            <div className="mt-2">
              <PhotoUploader
                value={values.image}
                onChange={(url) => set("image", url)}
                onError={setError}
              />
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader title="Route &amp; contact" description="Where and how to reach you." />
        <div className="mt-5 grid gap-4">
          <Select
            label="Origin"
            placeholder="Select pickup wilaya"
            value={values.origin_wilaya}
            onChange={(value) => set("origin_wilaya", value)}
            options={WILAYAS}
          />
          <Select
            label="Destination"
            placeholder="Select drop-off wilaya"
            value={values.destination}
            onChange={(value) => set("destination", value)}
            options={WILAYAS}
          />
          <Input
            label="Preferred delivery date (optional)"
            type="date"
            value={values.delivery_date}
            onChange={(event) => set("delivery_date", event.target.value)}
          />
          <Input
            label="Phone"
            type="tel"
            inputMode="tel"
            leftAddon="+213"
            placeholder="6 12 34 56 78"
            value={values.phone}
            onChange={(event) => set("phone", event.target.value)}
            required
          />
        </div>
      </Card>

      <div className="lg:col-span-2">
        {error ? <Alert tone="error" className="mb-3">{error}</Alert> : null}
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
          {onCancel ? (
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          ) : null}
          <Button type="submit" isLoading={isSubmitting} disabled={!isValid}>
            {submitLabel}
          </Button>
        </div>
      </div>
    </form>
  );
}
