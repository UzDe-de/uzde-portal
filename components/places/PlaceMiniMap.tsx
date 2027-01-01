"use client";

import { useState } from "react";
import styles from "@/app/places/PlacesEditorial.module.css";
import { Minus, Plus, ExternalLink } from "lucide-react";

type Props = {
  query: string;
  mapLink: string;
  title: string;
  openLabel: string;
  zoomInLabel: string;
  zoomOutLabel: string;
};

export default function PlaceMiniMap({ query, mapLink, title, openLabel, zoomInLabel, zoomOutLabel }: Props) {
  const [zoom, setZoom] = useState(15);
  const src = `https://www.google.com/maps?q=${encodeURIComponent(query)}&z=${zoom}&output=embed`;
  return (
    <div className={styles.miniMap}>
      <div className={styles.mapFrame}>
        <iframe title={title} src={src} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-full w-full border-0" />
        <div className={styles.mapControls}>
          <button type="button" aria-label={zoomInLabel} title={zoomInLabel} disabled={zoom >= 20} onClick={() => setZoom(z => Math.min(20, z + 1))} className={styles.mapControl}><Plus aria-hidden="true" size={18} /></button>
          <button type="button" aria-label={zoomOutLabel} title={zoomOutLabel} disabled={zoom <= 3} onClick={() => setZoom(z => Math.max(3, z - 1))} className={styles.mapControl}><Minus aria-hidden="true" size={18} /></button>
        </div>
      </div>
      <a href={mapLink} target="_blank" rel="noopener noreferrer" className={styles.mapOpen}>{openLabel}<ExternalLink aria-hidden="true" size={16} /></a>
    </div>
  );
}
