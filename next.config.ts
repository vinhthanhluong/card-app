import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  sassOptions: {
    // _functions.scss của theme cũ dùng cú pháp if() cũ của Sass
    silenceDeprecations: ["if-function"],
  },
  // Link cũ /couple_card/<slug> (WP, QR đã in) → URL mới /couple-card/<slug>
  async redirects() {
    return [{ source: "/couple_card/:slug*", destination: "/couple-card/:slug*", permanent: true }];
  },
};

export default nextConfig;
