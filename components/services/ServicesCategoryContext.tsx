"use client";

import { createContext, useContext, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";

type CategoryContext = {
  category: string;
  mobileCategory: string | null;
  heroCategory: string;
  setHeroCategory: Dispatch<SetStateAction<string>>;
  playOverride: boolean | null;
  setPlayOverride: Dispatch<SetStateAction<boolean | null>>;
  selectCategory: (id: string) => void;
  toggleMobileCategory: (id: string) => void;
};

const ServicesCategoryContext = createContext<CategoryContext | null>(null);

export function ServicesCategoryProvider({
  initialCategory,
  initialExpanded = false,
  children,
}: {
  initialCategory: string;
  initialExpanded?: boolean;
  children: ReactNode;
}) {
  const [category, setCategory] = useState(initialCategory);
  const [mobileCategory, setMobileCategory] = useState<string | null>(initialExpanded ? initialCategory : null);
  const [heroCategory, setHeroCategory] = useState(initialCategory);
  const [playOverride, setPlayOverride] = useState<boolean | null>(initialExpanded ? false : null);

  function selectCategory(id: string) {
    setCategory(id);
    setMobileCategory(id);
    setHeroCategory(id);
  }

  function toggleMobileCategory(id: string) {
    if (mobileCategory === id) {
      setMobileCategory(null);
      return;
    }
    selectCategory(id);
  }

  return (
    <ServicesCategoryContext.Provider value={{ category, mobileCategory, heroCategory, setHeroCategory, playOverride, setPlayOverride, selectCategory, toggleMobileCategory }}>
      {children}
    </ServicesCategoryContext.Provider>
  );
}

export function useServicesCategory() {
  const context = useContext(ServicesCategoryContext);
  if (!context) throw new Error("ServicesCategoryProvider is required");
  return context;
}
