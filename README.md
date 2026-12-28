# v-ai.jp — VNEXT AI Platform Landing Page

Landing page tổng cho 4 sản phẩm **V-Brain · V-Kaimei · Zumen-Agent · V-Protect**, dựng theo
artboard **1a** ("Trang đầy đủ — hero 3 cột") trong `V-AI Landing.dc.html`
(Claude Design project `d57fccc2`).

Static HTML/CSS/JS thuần — không cần build, không dependency.

## Cấu trúc

```
index.html            Nội dung trang (JP)
assets/styles.css     Token màu, bố cục, responsive
assets/main.js        Cảnh chạy của từng sản phẩm, demo bấm được, form
assets/hero-enterprise.webp  Đĩa giấy ở hero (bản nhỏ cho điện thoại: -m)
assets/bg-*.webp      Nền khung demo của 4 sản phẩm (Codex vẽ, 2026-12-28)
assets/brand/*.svg    Logo 4 sản phẩm
assets/img/og-image.png  Ảnh chia sẻ 1200×630
assets/i18n.js        Từ điển cũ, không nạp; giữ làm nguồn câu chữ
```

Trang không còn dùng `assets/img/shot-*` và `assets/img/kaimei-diagnosis.webp`.

## Cách trang này được thiết kế (2026-12-28)

Theo cách các trang nền tảng nhiều sản phẩm đang làm (Linear, Attio, Harvey, Glean, Cohere):

- **Hero là một vật thể duy nhất**: đĩa giấy cắt lớp (Codex vẽ, 2026-12-28), bốn phần tư bằng nhau = bốn sản phẩm, tâm = VNEXT AI.
  Mỗi phần vẽ đúng thứ sản phẩm làm việc với: tài liệu và câu trả lời, máy cũ và sơ đồ, bản vẽ CAD, mã nguồn dưới kính lúp.
  Màu vàng chỉ dùng cho phần AI đã làm. Đừng quay lại ẩn dụ (sách, chùa, tường thành): khách không đoán ra sản phẩm.
  **Chuyển động:** `hero-enterprise.webp` là nền *trước khi AI làm*; `hero-parts.webp` là atlas các mảnh giấy rời (bong bóng, mũi tên, ô sơ đồ,
  con trỏ, kính lúp…), đặt theo % trong từng `.quad`. CSS mang sẵn trạng thái cuối, `ACTS` trong `main.js` lùi về đầu rồi diễn lần lượt
  bốn phần, nghỉ 5 giây rồi lặp. Tự dừng khi ra khỏi màn hình, có nút dừng, tắt hẳn khi máy đặt giảm chuyển động.
  Thay ảnh thì phải thay cả hai file cùng lúc.
  CSS cắt đường tròn, tâm và đường chia nên luôn đúng hình học; chữ là HTML. Đã thử và bỏ: ảnh người/văn phòng (trông như ảnh AI làm sẵn),
  phong cảnh nhiều vật rời (lẻ tẻ, lệch), ký hiệu nhỏ và đường nối (khó hiểu). Phép thử khi thay ảnh: thu nhỏ vẫn thấy VNEXT AI là tâm;
  ảnh xám vẫn đếm được bốn phần; hai cặp nhãn thẳng hàng.
- **Cảnh sản phẩm nằm ở từng sản phẩm bên dưới**, chạy một lần khi cuộn tới; nút 「自分で試す」 đổi sang demo bấm được.
  HTML mang sẵn trạng thái cuối nên không có JS vẫn đọc được; `main.js` lùi về đầu rồi mở từng bước theo `data-at`.
- **Trang trắng, chữ mực, kẻ mảnh.** Màu sản phẩm chỉ ở khung demo, tab đang chọn và phần vừa thay đổi.
- **Demo bấm được** cho cả 4 sản phẩm: đổi người hỏi, chọn ô sơ đồ ra dòng nguồn, thử lệnh sửa bản vẽ, xem bản sửa mã.
- Không card pastel, không nút phát sáng, không demo lặp vô hạn, không nhãn tiếng Anh in hoa trên tiêu đề.
- `prefers-reduced-motion`: hiện luôn trạng thái cuối.

## Logo

Header và footer dùng logo chính chủ từ skill `vnext-ui`, không vẽ lại:

- Header (nền sáng): `vnext-logo-horizontal.svg`, cao 28px, kèm chữ V-AI
- Footer (nền tối): `vnext-logo-horizontal-light.svg`, cao 26px
- Favicon: `vnext-favicon-64.png` / `vnext-favicon-180.png`

Slogan **Beyond IT, for a Better Tomorrow** chỉ đặt ở footer. Luật dùng logo: xem `references/logo.md` của skill —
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
| Ảnh xem trước | `assets/img/og-image.png` | 1200×630 PNG. Đổi khẩu hiệu hay danh sách sản phẩm thì dựng lại ảnh này |
| Dữ liệu có cấu trúc | `<script type="application/ld+json">` | `Organization` · `WebSite` · `WebPage` · 4 `SoftwareApplication`. `@id` của V-Brain và V-Kaimei trùng `@id` trong prerender của hai site ấy để Google nối thành một thực thể. **Chỉ khai điều có thật** — không bịa địa chỉ, giá, hồ sơ mạng xã hội |
| Heading | thân trang | 1 `h1` (khẩu hiệu); tên 3 sản phẩm là `h3`; khối `#products` có một `h2` ẩn khỏi mắt |
| `robots.txt`, `sitemap.xml` | gốc repo | Một URL duy nhất; không khai `lastmod` vì trang đổi theo mỗi lần sửa |
| Favicon | gốc repo: `favicon.ico` (16/32/48), `favicon-192.png`, `apple-touch-icon.png` (180) | **Phải vuông 1:1** — Google không hiện favicon lệch tỉ lệ trên trang kết quả. `assets/vnext/vnext-favicon-*.png` là 64×68 và 180×190 nên không dùng được. Dựng từ `assets/vnext/vnext-mark.png`, đệm cho vuông; bản apple-touch nền **trắng** vì iOS tô đen chỗ trong suốt |

**Hiệu năng (Lighthouse mobile, 2026-09-29):** Perf 58 → 80, FCP 7,4 s → 2,7 s, LCP 10,1 s → 4,4 s,
CLS giữ 0,044. Hai việc làm nên con số ấy:
- Font Google tải **không chặn lượt vẽ đầu** (`media="print"` + `onload`, kèm `<noscript>`). File CSS
  của nó 119 KB và từng chặn vẽ ~1,5 s. Đừng trả nó về `rel="stylesheet"` trần.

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

## Design tokens

Ink `#14171f` · chữ phụ `#59616e` · kẻ `#e2e5ea` · V-Brain `#1b55c4` · V-Kaimei `#c4620f` · Zumen-Agent `#16805a` ·
V-Protect `#6b4fc8` · Font: Noto Sans JP + Barlow (số, tên sản phẩm) + JetBrains Mono (mã nguồn).
