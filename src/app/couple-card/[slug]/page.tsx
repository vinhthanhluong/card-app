import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getCoupleCard } from "@/lib/wp";
import LegacyTheme from "@/components/card/LegacyTheme";
import LovePage from "@/components/love/LovePage";
import "@/styles/love/styles.scss";

/**
 * /couple-card/<slug> — chọn giao diện theo taxonomy couple_cate trên WP:
 *   theme1, theme2 → LegacyTheme (bản chuyển từ WP)
 *   theme3         → LovePage (thiết kế mới; CSS đã scope trong .love)
 */

export async function generateMetadata({ params }: PageProps<"/couple-card/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const card = await getCoupleCard(decodeURIComponent(slug));
  if (!card) return {};

  return {
    title: card.title,
    icons: card.site_icon ? { icon: [{ url: card.site_icon, sizes: "32x32" }] } : undefined,
  };
}

async function CardContent({ params }: Pick<PageProps<"/couple-card/[slug]">, "params">) {
  const { slug } = await params;
  const card = await getCoupleCard(decodeURIComponent(slug));
  if (!card) notFound();

  if (card.terms.cate === "theme3") return <LovePage card={card} />;
  return <LegacyTheme card={card} />;
}

export default function Page(props: PageProps<"/couple-card/[slug]">) {
  return (
    <Suspense fallback={null}>
      <CardContent params={props.params} />
    </Suspense>
  );
}
