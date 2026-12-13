import { useState, type ComponentPropsWithoutRef } from "react";
import { photos, type Photo } from "./data";

const widths: Record<Photo, number> = {
  exterior: 800,
  stay: 1500,
  casino: 1500,
  tower: 1680,
  dining: 1500,
  queen: 1500,
  steak: 1680,
  visit: 1500,
  pool: 1500,
  deck: 1500,
};
const placeholder = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 600"><rect width="720" height="600" fill="#0e2033"/><g fill="#53e3fa" text-anchor="middle" font-family="sans-serif"><path d="M360 196l38 96-38-26-38 26Z"/><text x="360" y="340" font-size="32" letter-spacing="6">THE STRAT</text><text x="360" y="382" font-size="18">Photo unavailable</text></g></svg>`)}`;

type ImageProps = Omit<
  ComponentPropsWithoutRef<"img">,
  "src" | "srcSet" | "onError"
> & { photo: Photo };
export function ResortImage(props: ImageProps) {
  return <LocalImage key={props.photo} {...props} />;
}
function LocalImage({
  photo,
  alt = photos[photo],
  sizes,
  ...props
}: ImageProps) {
  const [attempt, setAttempt] = useState<
    "responsive" | "original" | "jpeg" | "unavailable"
  >("responsive");
  const full = `${photo}.webp`;
  const preview = `optimized/${photo}.webp`;
  // A missing thumbnail should retry the full-size file, then try a separate JPEG if WebP cannot load.
  const variants = {
    responsive: full,
    original: full,
    jpeg: `optimized/${photo}.jpg`,
    unavailable: placeholder,
  };
  return (
    <img
      {...props}
      data-photo={photo}
      data-source={attempt}
      alt={attempt === "unavailable" ? "Photo unavailable" : alt}
      sizes={sizes}
      srcSet={
        sizes && attempt === "responsive"
          ? `${preview} 640w, ${full} ${widths[photo]}w`
          : undefined
      }
      src={variants[attempt]}
      onError={(e) => {
        if (
          attempt === "responsive" &&
          e.currentTarget.currentSrc.endsWith("/" + preview)
        ) {
          setAttempt("original");
          return;
        }
        if (attempt !== "unavailable")
          setAttempt(attempt === "jpeg" ? "unavailable" : "jpeg");
      }}
    />
  );
}
