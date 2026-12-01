import Image from "next/image";

interface Props {
  src: string;
  alt: string;
  color?: string | null;
  sizes: string;
  priority?: boolean;
  className?: string;
  label?: string;
}

/** 16:9 cover. Falls back to a colour block when a post has no image. */
export default function CoverImage({ src, alt, color, sizes, priority, className = "", label }: Props) {
  return (
    <div className={`relative aspect-[16/9] overflow-hidden rounded-xl bg-surface ${className}`}>
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          fetchPriority={priority ? "high" : undefined}
          loading={priority ? "eager" : "lazy"}
          unoptimized={src.endsWith(".svg")}
          className="object-cover"
        />
      ) : (
        <div className="absolute inset-0 flex items-end p-5" style={{ background: color || "var(--color-brand)" }} aria-hidden="true">
          <span className="text-white/90 font-semibold text-lg leading-tight line-clamp-3">{label}</span>
        </div>
      )}
    </div>
  );
}
