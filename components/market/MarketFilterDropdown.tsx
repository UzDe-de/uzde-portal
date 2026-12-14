"use client";

import { useId, useRef, useState } from "react";
import FilterDropdown from "@/components/shared/FilterDropdown";

type Props = Readonly<{
  name: string;
  label: string;
  initialValue: string;
  options: ReadonlyArray<{ value: string; label: string }>;
  autoSubmit?: boolean;
}>;

export default function MarketFilterDropdown({ name, label, initialValue, options, autoSubmit = false }: Props) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(initialValue);
  return <div data-market-dropdown>
    <input ref={inputRef} type="hidden" name={name} value={value} />
    <FilterDropdown id={id} label={label} value={value} options={options} onChange={next => {
      setValue(next);
      if (inputRef.current) {
        inputRef.current.value = next;
        if (autoSubmit) inputRef.current.form?.requestSubmit();
      }
    }} />
  </div>;
}
