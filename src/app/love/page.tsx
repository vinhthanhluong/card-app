import type { Metadata } from "next";
import { getLoveCards, getLoveThemes } from "@/cards/love/api";
import ArchivePage from "@/cards/shared/archive/ArchivePage";

/** /love — danh sách tất cả thiệp love để quản lý (có thể khóa bằng mật khẩu, xem src/proxy.ts) */

export const metadata: Metadata = {
  title: "Quản lý thiệp love",
  robots: { index: false, follow: false },
};

const load = () => Promise.all([getLoveCards(), getLoveThemes()]);

export default function Page() {
  return <ArchivePage type="love" title="Thiệp love" load={load} />;
}
