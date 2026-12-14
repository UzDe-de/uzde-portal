"use client";

import FilterDropdown from "@/components/shared/FilterDropdown";

import type {
  SpecialistCategory,
} from "@/types/specialist";

type FilterOption<T extends string> = Readonly<{
  value: T;
  label: string;
}>;

type SpecialistFiltersProps = Readonly<{
  searchQuery: string;
  onSearchQueryChange: (value: string) => void;
  category: "all" | SpecialistCategory;
  onCategoryChange: (
    value: "all" | SpecialistCategory,
  ) => void;
  bundesland: string;
  onBundeslandChange: (value: string) => void;
  verifiedOnly: boolean;
  onVerifiedOnlyChange: (value: boolean) => void;
  premiumOnly: boolean;
  onPremiumOnlyChange: (value: boolean) => void;
  onReset: () => void;
  categories: ReadonlyArray<
    FilterOption<"all" | SpecialistCategory>
  >;
  bundeslaender: ReadonlyArray<FilterOption<string>>;
  labels: Readonly<{
    searchLabel: string;
    searchPlaceholder: string;
    categoryLabel: string;
    bundeslandLabel: string;
    allBundeslaender: string;
    verifiedOnly: string;
    premiumOnly: string;
    reset: string;
  }>;
}>;

function SearchIcon() {
  return (
    <svg aria-hidden="true" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 4 4" strokeLinecap="round" />
    </svg>
  );
}

export default function SpecialistFilters({
  searchQuery,
  onSearchQueryChange,
  category,
  onCategoryChange,
  bundesland,
  onBundeslandChange,
  verifiedOnly,
  onVerifiedOnlyChange,
  premiumOnly,
  onPremiumOnlyChange,
  onReset,
  categories,
  bundeslaender,
  labels,
}: SpecialistFiltersProps) {
  const activeCount = Number(category !== "all") + Number(bundesland !== "all") + Number(verifiedOnly) + Number(premiumOnly) + Number(searchQuery.trim().length > 0);
  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="specialist-search" className="mb-2 block text-xs font-semibold text-zinc-600 dark:text-zinc-300">{labels.searchLabel}</label>
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400"><SearchIcon /></span>
          <input id="specialist-search" type="search" value={searchQuery} onChange={(event) => onSearchQueryChange(event.target.value)} placeholder={labels.searchPlaceholder} className="h-12 w-full rounded-lg border border-zinc-200 bg-[#f8f8f8] pl-12 pr-4 text-sm text-zinc-900 outline-none placeholder:text-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500 dark:border-white/10 dark:bg-white/10 dark:text-white" />
        </div>
      </div>
      <div className="flex flex-col gap-3 rounded-xl bg-[#f1f1f1] p-2.5 dark:bg-white/[0.07] lg:flex-row lg:items-end lg:justify-between">
        <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-2 lg:max-w-[620px]">
          <FilterDropdown id="specialist-category" label={labels.categoryLabel} value={category} options={categories} onChange={onCategoryChange} />
          <FilterDropdown id="specialist-bundesland" label={labels.bundeslandLabel} value={bundesland} options={[{ value: "all", label: labels.allBundeslaender }, ...bundeslaender]} onChange={onBundeslandChange} />
        </div>
        <div className="flex flex-wrap items-center gap-2 lg:pb-0.5">
          <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-white px-3 text-xs font-medium text-zinc-800 dark:bg-white/10 dark:text-zinc-100 sm:text-sm">
            <input type="checkbox" checked={verifiedOnly} onChange={(event) => onVerifiedOnlyChange(event.target.checked)} className="size-4 accent-teal-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500" />{labels.verifiedOnly}
          </label>
          <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-white px-3 text-xs font-medium text-zinc-800 dark:bg-white/10 dark:text-zinc-100 sm:text-sm">
            <input type="checkbox" checked={premiumOnly} onChange={(event) => onPremiumOnlyChange(event.target.checked)} className="size-4 accent-teal-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500" />{labels.premiumOnly}
          </label>
          <span aria-label={`${activeCount} active filters`} className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white text-sm font-semibold tabular-nums text-teal-700 dark:bg-white/10 dark:text-teal-300">{activeCount}</span>
          <button type="button" onClick={onReset} className="min-h-10 rounded-lg bg-white px-3 text-xs font-medium text-zinc-700 transition hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500 dark:bg-white/10 dark:text-zinc-100 sm:text-sm">{labels.reset}</button>
        </div>
      </div>
    </div>
  );
}
