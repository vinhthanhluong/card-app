# Love Card – Next.js headless (WordPress)

Next.js 16 (App Router) + SCSS, dữ liệu lấy từ WordPress: https://thuthaotieulong.site

## Chạy

```bash
cd app
npm install
npm run dev          # http://localhost:3000
npm run build && npm start
```

Cấu hình domain WP trong `.env.local` (mẫu: `.env.example`):

```
WP_API_URL=https://thuthaotieulong.site
```

## Phía WordPress (bắt buộc)

Upload lên server 2 file của theme `theme-card`:

- `includes/headless_api.php` (mới) – REST endpoint `GET /wp-json/card/v1/couple/<slug>` và `/wp-json/card/v1/couple-id/<id>`
- `functions.php` – thêm dòng `require_once .../includes/headless_api.php`

Kiểm tra: mở `https://thuthaotieulong.site/wp-json/card/v1/couple/<slug>` thấy JSON là được.

## Routes

| URL | Tương đương WP |
| --- | --- |
| `/` | Home – đang để trống |
| `/couple-card` | trang quản lý: tổng số thiệp, lọc theo theme, tìm kiếm (khóa bằng `ARCHIVE_USER`/`ARCHIVE_PASSWORD` nếu có) |
| `/couple-card/<slug>` | chọn giao diện theo taxonomy `couple_cate`: theme1/theme2 = bản chuyển từ WP, theme3 = thiết kế mới |
| `/couple_card/<slug>` | link cũ → 308 sang `/couple-card/<slug>` |
| `/c/<id>` | link QR → 301 sang `/couple-card/<slug>` |

Dữ liệu được cache 1 phút (`cacheLife("minutes")`): sửa trong WP admin sẽ cập nhật sau khoảng 1 phút.

## Cấu trúc

```
src/
  app/couple-card/page.tsx                   # archive / quản lý thiệp
  app/couple-card/[slug]/page.tsx            # trang thiệp, chọn theme theo couple_cate
  components/card/LegacyTheme.tsx            # theme 1, 2 (tải public/card-cp/css/card.css)
  components/love/                           # theme 3
  components/archive/                        # bảng danh sách thiệp
  styles/card/                               # SCSS theme 1, 2 → build bằng `npm run css:card`
  styles/love/                               # SCSS theme 3 (scope trong .love)
  styles/archive/                            # SCSS trang quản lý
  proxy.ts                                   # khóa mật khẩu trang /couple-card
  lib/acf.ts                                 # kiểu dữ liệu + helper ACF (dùng được ở client)
  app/c/[id]/route.ts               # redirect QR
  components/card/*.tsx             # header, main, album, album-bg, memory, message, otp...
  lib/wp.ts                         # fetch + type dữ liệu WP
  styles/card/**/*.scss             # SCSS chuyển từ theme-card/card-cp/scss
public/card-cp/
  images/ fonts/                    # ảnh/font của theme
  js/                               # JS của theme (jQuery, slick, gsap, aos...) – nạp bởi LegacyScripts.tsx
```

Các file JS trong `public/card-cp/js` là bản copy từ theme, đã chỉnh nhẹ để chạy được khi nạp sau khi React render:
`legacy-init.js` (hàm `onWindowLoad`), `otp.js` (tách từ `otp_card.php`), `common.js`, `page/top.js`, `page/mp3.js`, `page/record.js`, `page/svg.js`.

## CSS theme 1/2

SCSS trong `src/styles/card` được build thành `public/card-cp/css/card.css` và chỉ tải trên thiệp theme 1/2, để không đè lên theme 3.
`npm run dev` / `npm run build` tự build trước. Khi đang sửa SCSS theme 1/2, chạy thêm `npm run css:card:watch`.
