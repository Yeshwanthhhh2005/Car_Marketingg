import { useState } from "react";

const SLUGS: Record<string, string> = {
  "maruti suzuki": "maruti-suzuki",
  "maruti": "maruti-suzuki",
  "suzuki": "maruti-suzuki",
  "hyundai": "hyundai",
  "tata": "tata",
  "honda": "honda",
  "toyota": "toyota",
  "bmw": "bmw",
  "mahindra": "mahindra",
  "kia": "kia",
  "volkswagen": "volkswagen",
  "vw": "volkswagen",
  "audi": "audi",
  "mercedes-benz": "mercedes-benz",
  "mercedes": "mercedes-benz",
  "jeep": "jeep",
};

function brandToSlug(brand: string): string | null {
  return SLUGS[brand.trim().toLowerCase()] ?? null;
}

function brandInitials(brand: string): string {
  return brand
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

export interface BrandLogoProps {
  brand: string;
  className?: string;
  /**
   * Pixel size of the rendered square box. Used for both the image bounds and
   * the fallback initial.
   */
  size?: number;
}

export function BrandLogo({ brand, className = "", size = 40 }: BrandLogoProps) {
  const slug = brandToSlug(brand);
  const [failed, setFailed] = useState(false);

  if (slug && !failed) {
    return (
      <img
        src={`/brand-logos/${slug}.svg`}
        alt={`${brand} logo`}
        width={size}
        height={size}
        loading="lazy"
        onError={() => setFailed(true)}
        className={`object-contain ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <div
      className={`flex items-center justify-center rounded-full bg-gradient-to-br from-slate-100 to-slate-200 text-slate-700 font-bold border border-slate-200 ${className}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.4) }}
      aria-label={`${brand} logo`}
    >
      {brandInitials(brand)}
    </div>
  );
}
