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

Upload lên server các file của theme `theme-card`:

- `includes/headless_api.php` – REST endpoint `GET /wp-json/card/v1/<type>/<slug>` (vd `love/<slug>`) và `/wp-json/card/v1/id/<id>` (link QR)
- `functions.php` – nạp `headless_api.php`, khai báo post type `love` + taxonomy `love_theme` (tự chuyển dữ liệu từ `couple_card` / `couple_cate` cũ khi mở wp-admin)

Kiểm tra: mở `https://thuthaotieulong.site/wp-json/card/v1/love/<slug>` thấy JSON là được.

## Routes

| URL | Nội dung |
| --- | --- |
| `/` | Home – đang để trống |
| `/love` | trang quản lý thiệp love: tổng số, lọc theo theme, tìm kiếm (khóa bằng `ARCHIVE_USER`/`ARCHIVE_PASSWORD` nếu có) |
| `/love/<slug>` | thiệp love, giao diện theo taxonomy `love_theme` (bảng theme: `src/cards/love/themes.tsx`) |
| `/couple_card/<slug>`, `/couple-card/<slug>` | link cũ → 308 sang `/love/<slug>` |
| `/c/<id>` | link QR → chuyển sang trang thiệp theo loại + slug |

Dữ liệu được cache 1 phút (`cacheLife("minutes")`): sửa trong WP admin sẽ cập nhật sau khoảng 1 phút.

## Cấu trúc

Mỗi loại thiệp (love, sau này school, baby, personal…) là một thư mục riêng trong `src/cards` và không import code của nhau.
Phần không riêng loại nào nằm trong `src/cards/shared`.

```
src/
  app/love/page.tsx, app/love/[slug]/page.tsx   # route thiệp love (loại mới: chép thư mục này)
  app/c/[id]/route.ts                           # redirect QR (mọi loại)
  proxy.ts                                      # khóa mật khẩu trang quản lý
  cards/
    registry.ts                                 # danh sách loại thiệp + hướng dẫn thêm loại mới
    shared/                                     # dùng cho mọi loại thiệp
      wp.ts, acf.ts                             # fetch WP, kiểu + helper ACF
      archive/                                  # trang quản lý danh sách (ArchivePage)
      LockGate.tsx, unlock.ts, idle.ts          # thứ tự tải: OTP trước, nội dung sau
      soundcloud.ts, Marquee.tsx, scrollLock.ts
    love/
      api.ts, types.ts, themes.tsx              # dữ liệu + bảng theme (hướng dẫn thêm theme trong themes.tsx)
      common/                                   # chỉ dùng trong love
        Otp.tsx, OtpLock.tsx, otp.scss          # màn khóa OTP trái tim
        classic/                                # khung chung theme 1/2: header + menu, nhạc, slider, album, lời nhắn, SCSS
      theme1/ theme2/ theme3/                   # phần riêng từng theme (component + styles.scss)
scripts/css-cards.mjs                           # build css theme (tự tìm file)
public/cards/love/
  images/                                       # ảnh trang trí của theme
  css/                                          # css build từ SCSS, mỗi theme 1 file
```

Toàn bộ giao diện là React (không còn jQuery/slick/gsap…): HTML được render sẵn ở server rồi React gắn tương tác (hydrate),
nên trang hiện ra trước cả khi JS tải xong.

## Thứ tự tải

0. Trang `/love/<slug>` là trang tĩnh (ISR, `ensureStatic = "navigation"`): HTML đã có đủ nội dung nên hiện ngay, không qua `<Suspense>`
   (React cố ý chờ thêm ~300ms trước khi hiện phần stream). Thiệp mới dựng ở lần mở đầu tiên rồi lưu lại; sửa trên WP thì tự làm mới (cacheLife của `getLoveCard`).
1. Thiệp có mã OTP: HTML ban đầu chỉ có màn OTP + `otp.css` (`love/common/OtpLock`, font tự host). CSS/font/ảnh/nhạc của nội dung chưa tải.
2. Trang OTP tải xong + trình duyệt rảnh → dựng trang chính phía sau lớp OTP (hoặc ngay khi nhập đúng mã).
   CSS theme truyền qua prop `css` của `shared/LockGate` (không đặt `<link>` trong children): React chờ css tải xong mới hiện trang chính.
3. Ảnh trang chính tải xong → dựng các panel ẩn: album, lời nhắn, memory (`LazyPanels` trong `love/common/classic/panels.tsx`); mở panel trước lúc đó thì dựng ngay.

`<img>` trong server component bị React tự thêm `<link rel="preload">` vào `<head>`: ảnh của panel ẩn phải có
`loading="lazy"` hoặc `fetchPriority="low"` để không bị tải trước trang chính.

## CSS

SCSS mỗi theme build riêng và chỉ tải ở theme đó. `scripts/css-cards.mjs` tự tìm file:
`src/cards/<type>/<theme>/styles.scss` → `public/cards/<type>/css/<theme>.css`, `src/cards/<type>/common/<tên>.scss` → `public/cards/<type>/css/<tên>.css`.
`npm run dev` / `npm run build` tự build trước. Khi đang sửa SCSS, chạy thêm `npm run css:card:watch`.

## Thêm theme / loại thiệp

**Theme love mới (vd theme4):** tạo `src/cards/love/theme4/` (`index.tsx` + `styles.scss`) → thêm 1 dòng trong `src/cards/love/themes.tsx` → WP: thêm term `theme4` trong Love Card → Theme.

**Loại thiệp mới (vd school):**
1. WP: bỏ comment dòng `school` trong `card_types()` (`includes/create_posttype.php`), tạo field group ACF với Location "Post Type is school", thêm term theme.
2. Tạo `src/cards/school/` theo khuôn `src/cards/love/` (`api.ts`, `types.ts`, `themes.tsx`, `theme1/`).
3. Chép `src/app/love/` → `src/app/school/`, đổi import sang school.
4. Thêm `school` vào `CARD_TYPES` (`src/cards/registry.ts`) và `matcher` trong `src/proxy.ts`.

CSS tự build, link QR `/c/<id>` tự chuyển đúng loại.
