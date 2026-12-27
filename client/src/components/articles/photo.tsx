interface PhotoProps {
  src: string;
  alt: string;
  width: number;
  height: number;
}

export const Photo = (props: PhotoProps) => (
  <img {...props} loading="lazy" className="my-6 h-auto w-full border-2 border-ink" />
);
