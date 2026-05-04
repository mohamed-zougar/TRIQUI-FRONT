"use client";

import React from "react";
import { Search } from "lucide-react";
import { Select } from "@/components/ui/Select";
import { WILAYAS } from "@/lib/wilayas";

export interface PostFiltersValue {
  query: string;
  origin: string;
  destination: string;
}

export interface PostFiltersProps {
  value: PostFiltersValue;
  onChange: (value: PostFiltersValue) => void;
  searchPlaceholder?: string;
  extra?: React.ReactNode;
}

export function PostFilters({ value, onChange, searchPlaceholder, extra }: PostFiltersProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-[1.4fr_1fr_1fr] sm:items-end">
      <label className="flex flex-col gap-1 text-sm">
        <span className="font-medium text-[var(--color-fg-secondary)]">Search</span>
        <span className="flex h-11 items-center gap-2 rounded-xl border border-[var(--color-border)] bg-white px-3 transition-colors focus-within:border-[var(--color-brand-500)]">
          <Search size={16} className="text-[var(--color-fg-muted)]" />
          <input
            type="search"
            placeholder={searchPlaceholder || "Search by name or description"}
            value={value.query}
            onChange={(event) => onChange({ ...value, query: event.target.value })}
            className="flex-1 bg-transparent text-sm text-[var(--color-fg-primary)] placeholder:text-[var(--color-fg-subtle)] outline-none"
          />
        </span>
      </label>

      <Select
        label="Origin"
        placeholder="All wilayas"
        value={value.origin}
        onChange={(origin) => onChange({ ...value, origin })}
        options={WILAYAS}
      />

      <Select
        label="Destination"
        placeholder="All wilayas"
        value={value.destination}
        onChange={(destination) => onChange({ ...value, destination })}
        options={WILAYAS}
      />

      {extra ? <div className="sm:col-span-3">{extra}</div> : null}
    </div>
  );
}
