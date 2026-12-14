"use client";
import { useState } from "react";
import FilterDropdown from "@/components/shared/FilterDropdown";
import styles from "./CreateMarketForm.module.css";
export default function FormDropdown({ id, name, label, initial, options, disabled, onValue }: { id: string; name: string; label: string; initial: string; options: ReadonlyArray<{value: string; label: string}>; disabled: boolean; onValue?: (value: string) => void }) {
  const [value, setValue] = useState(initial);
  return <fieldset data-market-dropdown disabled={disabled} className={styles.dropdown}>
    <input type="hidden" name={name} value={value} />
    <FilterDropdown id={id} label={label} value={value} options={options} onChange={next => { setValue(next); onValue?.(next); }} />
  </fieldset>;
}
