import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  sassOptions: {
    // _functions.scss của theme cũ dùng cú pháp if() cũ của Sass
    silenceDeprecations: ["if-function"],
  },
  // Link cũ → URL mới /love/<slug>: /couple_card/<slug> (WP cũ, QR đã in), /couple-card/<slug> (Next trước khi đổi)
  async redirects() {
    return [
      { source: "/couple_card", destination: "/love", permanent: true },
      { source: "/couple_card/:slug*", destination: "/love/:slug*", permanent: true },
      { source: "/couple-card", destination: "/love", permanent: true },
      { source: "/couple-card/:slug*", destination: "/love/:slug*", permanent: true },
    ];
  },
};

export default nextConfig;
