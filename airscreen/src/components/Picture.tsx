interface Props {
  /** File name in public/images without the size or type. */
  name: string;
  alt: string;
  width: number;
  height: number;
  /** Widths that exist on disk, smallest first. */
  widths: number[];
  sizes?: string;
  eager?: boolean;
  className?: string;
}

export const srcSet = (name: string, widths: number[]) => widths.map((w) => `/images/${name}-${w}.webp ${w}w`).join(", ");

export function Picture({ name, alt, width, height, widths, sizes = "100vw", eager, className }: Props) {
  return (
    <img
      className={className}
      src={`/images/${name}-${widths[widths.length - 1]}.webp`}
      srcSet={srcSet(name, widths)}
      sizes={sizes}
      width={width}
      height={height}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding={eager ? "sync" : "async"}
    />
  );
}
