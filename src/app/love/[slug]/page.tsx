import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createElement } from "react";
import { getLoveCard, getLoveCards } from "@/cards/love/api";
import { getLoveTheme } from "@/cards/love/themes";

/**
 * /love/<slug> — thiệp love, giao diện theo taxonomy love_theme trên WP (bảng theme: src/cards/love/themes.tsx).
 *
 * Trang tĩnh (ISR): thiệp có sẵn lúc build thì dựng sẵn; thiệp mới dựng ở lần mở đầu tiên rồi lưu lại.
 * HTML trả về đã có đủ nội dung (màn OTP...) → hiện ngay, không phải chờ stream như khi để trong <Suspense>
 * (React còn cố ý chờ thêm ~300ms trước khi hiện phần stream). Dữ liệu làm mới theo cacheLife của getLoveCard.
 */
export const ensureStatic = "navigation";
// Thiệp luôn mở trực tiếp (link/QR), không chuyển qua lại bằng <Link>: tắt kiểm tra "instant navigation"
// (nó đòi bọc params trong <Suspense> — sẽ thêm lại độ trễ ~300ms khi hiện). Trang vẫn tĩnh nhờ ensureStatic.
export const instant = false;

export async function generateStaticParams() {
  // Cache Components cần ít nhất 1 param; WP lỗi / chưa có thiệp → param giả (notFound bên dưới)
  const cards = await getLoveCards().catch(() => []);
  return cards.length ? cards.map((c) => ({ slug: c.slug })) : [{ slug: "__placeholder__" }];
}

export async function generateMetadata({ params }: PageProps<"/love/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const card = await getLoveCard(decodeURIComponent(slug));
  if (!card) return {};

  return {
    title: card.title,
    icons: card.site_icon ? { icon: [{ url: card.site_icon, sizes: "32x32" }] } : undefined,
  };
}

export default async function Page({ params }: PageProps<"/love/[slug]">) {
  const { slug } = await params;
  const card = await getLoveCard(decodeURIComponent(slug));
  if (!card) notFound();

  // component theme lấy từ bảng cố định (không tạo mới mỗi lần render)
  return createElement(getLoveTheme(card.theme), { card });
}
