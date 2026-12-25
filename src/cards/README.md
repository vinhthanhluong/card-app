# src/cards — các loại thiệp

Mỗi loại thiệp (love, sau này school, baby, personal) là 1 module **riêng**, không dùng chung code với nhau.
Chỉ `shared/` là dùng chung cho mọi loại.

```
src/cards/
  registry.ts          danh sách loại thiệp (CARD_TYPES) + đường dẫn /<type>/<slug>
  shared/              dùng chung mọi loại: gọi WP (wp.ts), kiểu + hàm ACF (acf.ts)
  love/
    api.ts             lấy dữ liệu WP: post type `love`, taxonomy theme `love_theme`
    types.ts           kiểu ACF của thiệp love
    themes.tsx         bảng theme → component (import động: mỗi trang chỉ nạp theme đang dùng)
    common/            dùng chung mọi theme love (React, không jQuery):
      Otp.tsx / OtpLock.tsx    màn khoá OTP (OtpLock = kèm css, cho theme ngoài khung classic)
      soundcloud.ts            hook điều khiển nhạc SoundCloud (useSoundCloud)
      Marquee.tsx              dải ảnh chạy ngang liên tục
      unlock.ts, scrollLock.ts tín hiệu "đã mở khoá", khoá cuộn trang
      classic/         khung trang chung của theme 1/2: header + menu, slider, nhạc, panel album / lời nhắn,
                       bìa album kéo lên, state các panel (panels.tsx) + scss chung của 2 theme
    theme1/ theme2/ theme3/   phần riêng từng theme: component + style
    archive/           trang quản lý danh sách /love
```

Asset tĩnh: `public/cards/<type>/` (love: css build ra, images).

CSS mỗi theme build riêng bằng Sass (`npm run css:card`, tự chạy trước `dev`/`build`)
→ `public/cards/love/css/<theme>.css`, gắn bằng `<link>` trong theme đó → trang chỉ tải CSS của đúng theme.

## Thêm theme love (vd theme4)
1. Tạo `love/theme4/index.tsx` (+ `styles.scss`). Phần dùng chung lấy từ `love/common`
   (vd `<OtpLock>`, `useSoundCloud`, `<Marquee>`), hoặc dựng trên khung `common/classic/ClassicPage` như theme 1/2.
2. Thêm `theme4: dynamic(() => import("./theme4"))` vào `love/themes.tsx`.
3. Thêm `src/cards/love/theme4/styles.scss:public/cards/love/css/theme4.css` vào script `css:card` trong package.json,
   gắn `<link rel="stylesheet" precedence="default" href="/cards/love/css/theme4.css" />` trong theme.
4. WP: Love Card → Theme → thêm term `theme4`.

## Thêm loại thiệp (vd school)
1. WP: bỏ comment dòng `school` trong `card_types()` (theme-card/includes/create_posttype.php), upload,
   vào Settings → Permalinks bấm Save, tạo field group ACF với Location "Post Type is School Card".
2. Tạo `src/cards/school/` theo khuôn `love/` (api.ts dùng `fetchCard("school", slug)`, types.ts, themes.tsx...).
3. Route `src/app/school/[slug]/page.tsx` (+ `src/app/school/page.tsx` nếu cần trang quản lý, thêm vào matcher trong src/proxy.ts).
4. Thêm `school` vào `CARD_TYPES` trong `registry.ts` (link QR /c/<id> tự chuyển đúng loại).
