# v-ai.jp — VNEXT AI Platform Landing Page

Landing page tổng cho 4 sản phẩm **V-Brain · V-Kaimei · Zumen-Agent · V-Protect**, dựng theo
artboard **1a** ("Trang đầy đủ — hero 3 cột") trong `V-AI Landing.dc.html`
(Claude Design project `d57fccc2`).

Static HTML/CSS/JS thuần — không cần build, không dependency.

## Cấu trúc

```
index.html          Toàn bộ nội dung trang (JP)
assets/styles.css   Design tokens + layout + responsive
assets/main.js      Mobile nav, scroll reveal, form handler
assets/vnext/       Logo chính chủ VNEXT (copy từ skill vnext-ui)
assets/i18n.js      Từ điển 3 ngôn ngữ
assets/img/         Ảnh minh hoạ 3 sản phẩm (webp + png)
```

## Logo

Header và footer dùng logo chính chủ từ skill `vnext-ui`, không vẽ lại:

- Header (nền sáng): `vnext-logo-horizontal.svg`, cao 28px
- Footer (nền tối): `vnext-logo-horizontal-light.svg`, cao 26px
- Favicon: `vnext-favicon-64.png` / `vnext-favicon-180.png`

Slogan **Beyond IT, for a Better Tomorrow** đặt ngay dưới logo (xếp dọc) để
tiết kiệm bề ngang cho thanh điều hướng; ẩn ở màn hình ≤ 1180px. Luật dùng logo: xem `references/logo.md` của skill —
giữ tỉ lệ (`height` + `width:auto`), không viền, không đổ bóng, không đổi màu.

## Chạy local

```bash
python -m http.server 4321
```

Mở http://127.0.0.1:4321

## Deploy

Đang chạy trên **GitHub Pages**: <https://vnext-japan-software.github.io/v-ai-jp/>

Nguồn là nhánh `main`, thư mục gốc. Đẩy lên `main` là Pages tự build lại, khoảng
một phút:

```bash
git push origin main
```

Xem trạng thái build:

```bash
gh api repos/VNEXT-JAPAN-SOFTWARE/v-ai-jp/pages/builds/latest --jq .status
```

### Tên miền v-ai.jp — đã gắn

DNS trỏ 4 bản ghi A về GitHub Pages (`185.199.108–111.153`), file `CNAME` chứa
`v-ai.jp`. `vnext-japan-software.github.io/v-ai-jp/` tự 301 về `https://v-ai.jp/`.

⚠️ Mọi URL tuyệt đối trong `<head>` (`canonical`, `og:url`, `og:image`,
`twitter:image`, JSON-LD) phải là `https://v-ai.jp/…`. Từ lúc gắn tên miền tới
2026-09-28 chúng vẫn trỏ `github.io` — tức canonical chỉ vào một URL chuyển
hướng ngược về chính trang này, và Google nhận hai tín hiệu trái nhau.

## SEO

| Thứ | Ở đâu | Ghi chú |
|---|---|---|
| `title`, `description` | `<head>` | Có chữ **V-AI** — chính tên miền, mà trước đó không xuất hiện lần nào trên trang |
| Ảnh xem trước | `assets/img/og-image.png` | 1200×630 PNG. Đừng dùng `hero-platform.webp`: WebP không hiện được ở mọi bot xem trước, và nó khác cỡ đã khai. Có ảnh hero 4 sản phẩm bên trong: đổi hero hay khẩu hiệu thì dựng lại ảnh này |
| Dữ liệu có cấu trúc | `<script type="application/ld+json">` | `Organization` · `WebSite` · `WebPage` · 4 `SoftwareApplication`. `@id` của V-Brain và V-Kaimei trùng `@id` trong prerender của hai site ấy để Google nối thành một thực thể. **Chỉ khai điều có thật** — không bịa địa chỉ, giá, hồ sơ mạng xã hội |
| Heading | thân trang | 1 `h1` (khẩu hiệu); tên 3 sản phẩm là `h3`; khối `#products` có một `h2` ẩn khỏi mắt |
| `robots.txt`, `sitemap.xml` | gốc repo | Một URL duy nhất; không khai `lastmod` vì trang đổi theo mỗi lần sửa |
| Favicon | gốc repo: `favicon.ico` (16/32/48), `favicon-192.png`, `apple-touch-icon.png` (180) | **Phải vuông 1:1** — Google không hiện favicon lệch tỉ lệ trên trang kết quả. `assets/vnext/vnext-favicon-*.png` là 64×68 và 180×190 nên không dùng được. Dựng từ `assets/vnext/vnext-mark.png`, đệm cho vuông; bản apple-touch nền **trắng** vì iOS tô đen chỗ trong suốt |

**Hiệu năng (Lighthouse mobile, 2026-09-29):** Perf 58 → 80, FCP 7,4 s → 2,7 s, LCP 10,1 s → 4,4 s,
CLS giữ 0,044. Hai việc làm nên con số ấy:
- Font Google tải **không chặn lượt vẽ đầu** (`media="print"` + `onload`, kèm `<noscript>`). File CSS
  của nó 119 KB và từng chặn vẽ ~1,5 s. Đừng trả nó về `rel="stylesheet"` trần.
- `assets/hero-platform.webp` (phần tử LCP) nén lại WebP q76: 432 → 191 KB, cùng cỡ 1376×768.
  So pixel với bản cũ: không khác ở ngưỡng nhìn thấy được.

Thêm một khối mới có tiêu đề thì dùng thẻ heading thật (`h2`/`h3` kèm
`style="margin:0;font:…"`), đừng dùng `<div>` to chữ — với bot, `<div>` không
phải tiêu đề.

Repo đang **public** vì GitHub Pages chỉ hỗ trợ repo public ở gói free của org.
Muốn giữ private thì chuyển sang Cloudflare Pages hoặc Vercel.

## Các chỗ cần hoàn thiện

| Mục | Vị trí | Việc cần làm |
|---|---|---|
| Form liên hệ | script cuối `index.html` | Gửi tới `<meta name="contact-endpoint">` (API của V-Brain), chỉ báo thành công khi máy chủ trả OK. ⚠️ API chưa cho phép origin `https://v-ai.jp` (preflight 403, đo 2026-12-25): thêm trước khi đưa lên |
| 会社概要 | `#company` | Bổ sung 所在地・設立・代表者・電話番号 khi có thông tin chính thức |
| Privacy policy | footer + form note | Trỏ `https://vnext.co.jp/privacy-policy.html` (chính sách cấp công ty). Chưa có văn bản 利用規約 riêng nên link ấy đã gỡ |

## Ảnh minh hoạ sản phẩm

Trang đang dùng `assets/shot-{brain,kaimei,cad,protect}.webp` (800×500). Hero `assets/hero-platform.webp`
(1536×1024) gồm 4 cảnh, mỗi cảnh cho thấy một sản phẩm **làm gì**. Ảnh **không có chữ**: tên, câu giải thích
và logo ở giữa là HTML (`data-hero-cap`, `data-hero-mark`), đặt theo % của ảnh. Nền hero `#d6ecfc` phải khớp
nền ảnh. Ảnh hero và 4 card do Codex vẽ (2026-12-25): đầu vào → AI → kết quả.
Đừng thay bằng ảnh đẹp mà không nói được sản phẩm làm gì.

**Câu chữ:** nói việc cụ thể, không khẩu hiệu chung chung (価値創出, 競争力の強化…), không nhãn tiếng Anh in hoa phía trên
tiêu đề, không chữ chuyển màu, không bảng điều khiển giả. Chữ nhỏ nhất 12px (trừ dòng slogan ở header). Tên sản phẩm trong đoạn văn bọc `.nb` để
không bị cắt ở dấu gạch nối.

Bốn ảnh card là 4 cảnh ấy vẽ lớn, cùng phong cách 3D; để trống góc trên trái cho nhãn.

Bản cũ (`assets/img/`): ba card dùng `<picture>`: trình duyệt lấy WebP, `.png` là bản dự phòng.

| File | WebP | PNG |
|---|---|---|
| `assets/img/shot-brain.*` | 19 KB | 304 KB |
| `assets/img/shot-kaimei.*` | 23 KB | 312 KB |
| `assets/img/shot-cad.*` | 33 KB | 349 KB |

Kích thước gốc 800×500 (tỉ lệ 8:5), hiển thị ở 356×218 nên vẫn nét trên màn
Retina. Bản gửi tới ~1.1 MB mỗi ảnh đã được thu nhỏ và nén lại — đừng ghi đè
bằng file gốc chưa xử lý.

Thay ảnh khác: giữ đúng tỉ lệ 8:5, xuất cả `.webp` và `.png` cùng tên, rồi cập
nhật khoá `brain.alt` / `kaimei.alt` / `cad.alt` trong `i18n.js` cho cả ba ngôn ngữ.

## Ngôn ngữ — hiện CHỈ tiếng Nhật

> ⚠️ **Mục này mô tả bản trước 2026-09-25.** Đợt làm lại LP (`7388aba`, `b47eb71`) bỏ hẳn
> cơ chế đổi ngôn ngữ: `index.html` không còn nạp `assets/i18n.js`, không còn thuộc tính
> `data-i18n` nào. Biểu tượng 🌐 "JA" trên header chỉ là trang trí — một `<div>`, không có
> script, bấm không đổi gì.
>
> **Quyết định 2026-09-28:** giữ trang một ngôn ngữ, SEO chỉ tiếng Nhật; tiếng Anh/Việt làm
> sau. Khi làm thì **mỗi ngôn ngữ một URL** (`/en/`, `/vi/`) kèm `hreflang` hai chiều và
> `x-default` — đừng dựng lại kiểu đổi chữ bằng JS trên cùng một URL như dưới đây: Google chỉ
> index bản HTML gốc, nên hai bản kia không bao giờ lên kết quả tìm kiếm.
>
> `assets/i18n.js` giữ lại làm nguồn câu chữ cho ngày đó.

Bản cũ: 日本語 (mặc định) · English · Tiếng Việt.

- Từ điển: [assets/i18n.js](assets/i18n.js) — 113 khoá × 3 ngôn ngữ, nhúng thẳng
  bằng `<script>` nên không cần `fetch`, không nháy chữ khi tải.
- Bộ chọn là **một nút** (icon quả địa cầu + mã ngôn ngữ) mở ra danh sách
  日本語 / English / Tiếng Việt. Đóng bằng `Esc` hoặc bấm ra ngoài. Ở màn hình
  ≤ 980px JS chuyển nút vào trong menu hamburger, vùng chạm 44px.
- Đánh dấu trong HTML: `data-i18n` (text), `data-i18n-html` (có thẻ con như
  `<em>`, `<br>`, link), `data-i18n-ph` (placeholder), `data-i18n-aria`,
  `data-i18n-content` (thẻ meta).
- Khi đổi: cập nhật luôn `<title>`, meta description, `<html lang>`, nhãn ARIA;
  lưu lựa chọn vào `localStorage`; lần đầu tự đoán theo `navigator.language`.
- Không dịch: tên sản phẩm, khẩu hiệu thương hiệu, các dòng chữ English thuộc
  nhận diện (`PEOPLE TECHNOLOGY…`, `One Platform…`, `VNEXT AI Platform`,
  `01 VALUE`…).

Thêm chuỗi mới: đặt khoá vào cả ba ngôn ngữ trong `i18n.js`, rồi gắn
`data-i18n="khoá"` vào phần tử. Thiếu khoá thì phần tử giữ nguyên chữ gốc trong HTML.

Chiều cao 3 card được `main.js` đo và cân lại sau mỗi lần đổi ngôn ngữ — độ dài
chữ mỗi thứ tiếng khác nhau nên không thể khoá cứng theo số dòng.

## Chuyển động

Theo ngân sách trong `references/effects.md` của skill `vnext-ui`:

| Hiệu ứng | Chi tiết |
|---|---|
| Nền chuyển động | **1 vùng duy nhất** — quầng sáng `.hero__aura` trôi 26s ở hero |
| Vào màn | `slide-up` 350ms, stagger 60ms, tối đa 6 bậc mỗi cụm |
| Header | Đổ bóng nhẹ khi rời đỉnh trang |
| Điều hướng | Gạch chân mục đang xem, tính theo vị trí cuộn |
| Hover | Card nâng 4px + logo sản phẩm phóng 1.05 + ô capture đổ bóng + CTA ấm lên; STEP mọc vạch xanh; FAQ sáng nền + dấu Q nhích; nút nhấc 1px; link footer mọc gạch chân |
| Bấm | Nút và CTA lún 1px (`:active`) |

Toàn bộ hover nằm trong `@media (hover:hover) and (pointer:fine)` nên máy cảm ứng
không bị kẹt trạng thái; `@media (hover:none)` tắt hiệu ứng nhấc.

Hiệu ứng vào màn dùng thuộc tính `translate`/`scale` riêng, **không dùng**
`transform` — nếu dùng chung thì `.reveal.is-in{transform:none}` sẽ triệt tiêu
mọi `transform` khi hover trên cùng phần tử.

Token thời lượng/easing nằm ở `:root` trong `styles.css` (`--dur-fast` 150ms,
`--dur` 250ms, `--dur-slow` 350ms, `--ease-spring`). Không có animation lặp vô
tận trên nội dung — chỉ nền hero. `prefers-reduced-motion: reduce` tắt toàn bộ.

Nội dung không phụ thuộc JS: class `.js` được gắn trong `<head>`, nếu JS lỗi thì
mọi phần tử `.reveal` hiện bình thường thay vì ẩn vĩnh viễn.

## Design tokens

Navy `#0a2550` · Blue `#1e63d6` · V-Brain `#0a3d91` · V-Kaimei `#c2410c` ·
Zumen-Agent `#15803d` · V-Protect `#6b4fc8` (tím nhạt `#8f78e6` cho hình) · Font: Noto Sans JP + Space Grotesk.
