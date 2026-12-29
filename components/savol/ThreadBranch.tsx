"use client";

import styles from "./SavolDetail.module.css";
import { useState, type ReactNode } from "react";
import { ChevronDown, ChevronRight, Minus } from "lucide-react";

type Props = Readonly<{
  locale: "uz" | "de";
  count: number;
  children: ReactNode;
}>;

export default function ThreadBranch({ locale, count, children }: Props) {
  const [expanded, setExpanded] = useState(true);
  const label = locale === "de" ? "Kommentare" : "Izohlar";
  return (
    <div className={styles.threadBranch}>
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((value) => !value)}
        className={styles.threadToggle}
      >
        {expanded ? <Minus size={14} aria-hidden="true" /> : <ChevronRight size={14} aria-hidden="true" />}
        {label} ({count})
        {expanded && <ChevronDown size={13} aria-hidden="true" />}
      </button>
      {expanded && (
        <div className="relative mt-1 min-w-0">
          {children}
        </div>
      )}
    </div>
  );
}
