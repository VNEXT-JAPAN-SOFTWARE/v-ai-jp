# v-ai.jp — VNEXT AI Platform Landing Page

Landing page tổng cho 4 sản phẩm **V-Brain · V-Kaimei · Zumen-Agent · V-Protect**.
Static HTML/CSS/JS thuần, không cần build, không dependency.

## Ý thiết kế

Bốn sản phẩm có chung một điểm: câu trả lời của AI luôn kèm **căn cứ (根拠)**, là tên tài liệu,
dòng mã nguồn, vị trí trên bản vẽ. **Sợi chỉ cam** nối câu trả lời với căn cứ: có thật trong ảnh
đầu trang, và vẽ bằng SVG trong demo V-Brain và V-Protect.

- Màu cam `--thread` chỉ dùng cho sợi chỉ và chỗ nó chạm vào, không dùng để trang trí.
- Không bịa số liệu hiệu quả. Số trên trang phải có nguồn từ trang sản phẩm hoặc trang công ty.
  Demo minh hoạ thì ghi 「表示例」.
- Tiêu đề tiếng Nhật ngắt dòng theo cụm bằng `<span class="k">`.

## Cấu trúc

```
index.html          Toàn bộ nội dung trang (JP)
assets/styles.css   Token màu, bố cục, responsive
assets/main.js      Sợi chỉ, 3 demo, form liên hệ
assets/brand/       Logo 4 sản phẩm (chép từ repo từng sản phẩm)
assets/img/         lineup-1/2 (ảnh đầu trang), kaimei-diagnosis, og-image
assets/i18n.js      Từ điển 3 ngôn ngữ của bản cũ, trang không nạp
```

`lineup-1.webp` và `lineup-2.webp` là một ảnh cắt đôi ở x=739/1536: máy bàn ghép liền, điện thoại
xếp hai hàng. Mép trên và dưới đã hoà về `--mist`; đổi ảnh thì đo lại màu này.

## Logo

Header dùng `vnext-logo-horizontal.svg` (cao 28px), footer dùng `vnext-logo-horizontal-light.svg`
(cao 26px). Giữ tỉ lệ, không viền, không đổ bóng, không đổi màu.

## Form liên hệ

Gửi `POST` JSON tới `<meta name="contact-endpoint">` (API liên hệ của V-Brain, cùng API mà trang
V-Kaimei dùng). Chỉ báo thành công khi máy chủ trả OK; lỗi thì giữ nguyên nội dung đã nhập và chỉ
sang trang liên hệ của công ty.

⚠️ API chỉ nhận trang có trong danh sách origin được phép. Đo ngày 2026-12-25: `https://v-ai.jp`
**chưa có** trong danh sách (preflight trả 403), nên phải thêm trước khi đưa bản này lên.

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
| Ảnh xem trước | `assets/img/og-image.png` | 1200×630 PNG. Đừng dùng WebP: không phải bot xem trước nào cũng hiện được |
| Dữ liệu có cấu trúc | `<script type="application/ld+json">` | `Organization` · `WebSite` · `WebPage` · 4 `SoftwareApplication`. `@id` của V-Brain, V-Kaimei và V-Protect trùng `@id` trong prerender của các site ấy để Google nối thành một thực thể. **Chỉ khai điều có thật** — không bịa địa chỉ, giá, hồ sơ mạng xã hội |
| Heading | thân trang | 1 `h1` (khẩu hiệu); mỗi khối một `h2` |
| `robots.txt`, `sitemap.xml` | gốc repo | Một URL duy nhất; không khai `lastmod` vì trang đổi theo mỗi lần sửa |
| Favicon | gốc repo: `favicon.ico` (16/32/48), `favicon-192.png`, `apple-touch-icon.png` (180) | **Phải vuông 1:1** — Google không hiện favicon lệch tỉ lệ trên trang kết quả. `assets/vnext/vnext-favicon-*.png` là 64×68 và 180×190 nên không dùng được. Dựng từ `assets/vnext/vnext-mark.png`, đệm cho vuông; bản apple-touch nền **trắng** vì iOS tô đen chỗ trong suốt |

**Hiệu năng (Lighthouse mobile, 2026-09-29, bản trước khi thiết kế lại):** Perf 58 → 80, FCP 7,4 s → 2,7 s, LCP 10,1 s → 4,4 s,
CLS giữ 0,044. Hai việc làm nên con số ấy:
- Font Google tải **không chặn lượt vẽ đầu** (`media="print"` + `onload`, kèm `<noscript>`). File CSS
  của nó 119 KB và từng chặn vẽ ~1,5 s. Đừng trả nó về `rel="stylesheet"` trần.
- `assets/hero-platform.webp` (phần tử LCP) nén lại WebP q76: 432 → 191 KB, cùng cỡ 1376×768.
  So pixel với bản cũ: không khác ở ngưỡng nhìn thấy được.

Repo đang **public** vì GitHub Pages chỉ hỗ trợ repo public ở gói free của org.
Muốn giữ private thì chuyển sang Cloudflare Pages hoặc Vercel.

## Các chỗ cần hoàn thiện

| Mục | Việc cần làm |
|---|---|
| Form liên hệ | Cho phép origin `https://v-ai.jp` ở API liên hệ, rồi gửi thử một đơn thật |
| Zumen-Agent | Chưa có trang giới thiệu công khai nên nút dẫn về form; có trang thì đổi link và thêm vào footer |
| 会社概要 | Bổ sung 所在地・設立・代表者・電話番号 khi có thông tin chính thức |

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

