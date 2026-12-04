import Image from "next/image";
import wordmark from "@/assets/logo/belra.webp";
import squareMark from "@/assets/logo/belra kotak.webp";

export default function BrandMark({
  variant = "wide",
  className = "",
  alt = "",
}: {
  variant?: "wide" | "square";
  className?: string;
  alt?: string;
}) {
  const square = variant === "square";

  return (
    <Image
      src={square ? squareMark : wordmark}
      alt={alt}
      width={square ? 42 : 132}
      height={square ? 43 : 55}
      className={`h-auto shrink-0 rounded-md ${className}`}
    />
  );
}
