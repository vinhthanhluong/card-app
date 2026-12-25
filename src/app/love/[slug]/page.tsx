import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createElement, Suspense } from "react";
import { getLoveCard } from "@/cards/love/api";
import { getLoveTheme } from "@/cards/love/themes";

/** /love/<slug> — thiệp love, giao diện theo taxonomy love_theme trên WP (bảng theme: src/cards/love/themes.tsx) */

export async function generateMetadata({ params }: PageProps<"/love/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const card = await getLoveCard(decodeURIComponent(slug));
  if (!card) return {};

  return {
    title: card.title,
    icons: card.site_icon ? { icon: [{ url: card.site_icon, sizes: "32x32" }] } : undefined,
  };
}

async function CardContent({ params }: Pick<PageProps<"/love/[slug]">, "params">) {
  const { slug } = await params;
  const card = await getLoveCard(decodeURIComponent(slug));
  if (!card) notFound();

  // component theme lấy từ bảng cố định (không tạo mới mỗi lần render)
  return createElement(getLoveTheme(card.theme), { card });
}

export default function Page(props: PageProps<"/love/[slug]">) {
  return (
    <Suspense fallback={null}>
      <CardContent params={props.params} />
    </Suspense>
  );
}
