import Image from "next/image";

/**
 * Shows a whole photo in a box of any shape, never cropped. The space left
 * around it is filled with a blurred copy of the same photo (a tiny file).
 * The parent must be positioned and clip its overflow.
 */
export default function FullPhoto({ src, alt, sizes }: { src: string; alt: string; sizes: string }) {
  return (
    <>
      <Image
        src={src}
        alt=""
        aria-hidden
        fill
        draggable={false}
        sizes="32px"
        className="scale-110 object-cover opacity-70 blur-lg"
      />
      <Image src={src} alt={alt} fill draggable={false} sizes={sizes} className="object-contain" />
    </>
  );
}
