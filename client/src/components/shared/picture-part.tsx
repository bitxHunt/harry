import { place, type Box } from "@/lib/picture-units";

interface PicturePartProps extends Box {
  src: string;
  className?: string;
  loading?: "lazy" | "eager";
}

// The files are drawn at twice their size in the picture.
export const PicturePart = ({ src, className = "", loading = "lazy", ...box }: PicturePartProps) => (
  <img
    src={src}
    alt=""
    width={box.width * 2}
    height={box.height * 2}
    loading={loading}
    className={`absolute max-w-none ${className}`}
    style={place(box)}
  />
);
