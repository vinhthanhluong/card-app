import { imgUrl, type WpImage } from "@/cards/shared/acf";

/** Ảnh ACF (array) hoặc URL thô. alt luôn rỗng theo quy ước dự án. */
export default function Img({ image, eager = false }: { image: WpImage | string; eager?: boolean }) {
  const src = typeof image === "string" ? image : imgUrl(image);
  if (!src) return null;
  const size = typeof image === "object" && image ? { width: image.width, height: image.height } : {};

  return <img src={src} {...size} loading={eager ? "eager" : "lazy"} decoding="async" alt="" />;
}
