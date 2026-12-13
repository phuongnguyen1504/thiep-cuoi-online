# Thiệp cưới online (clone, mobile-first)

Toàn bộ nội dung nằm trong **`data/content.json`** – chỉ cần sửa file này.

```
index.html        khung trang (không cần sửa)
css/style.css     giao diện (mobile 420px trước, responsive PC ở cuối file)
js/app.js         đọc content.json, vẽ lịch, đếm ngược, nhạc, form RSVP
data/content.json NỘI DUNG: tên, ngày, địa điểm, ảnh, lời chúc...
image/ audio/ fonts/   tài nguyên đã tải về
```

## Sửa nội dung
- Đổi tên, địa chỉ, giờ, link bản đồ… trong `content.json`.
- `wedding.date` (YYYY-MM-DD): tự sinh lịch, trái tim đánh dấu ngày cưới và ngày hiển thị ở mọi mục.
- `wedding.countdownTo`: thời điểm đếm ngược.
- Đổi ảnh: bỏ ảnh mới vào `image/`, sửa đường dẫn trong JSON (album cần đúng 7 ảnh).
- Nhạc: đổi `music.src`. Footer: `footer.text` ("MADE BY ME").
- Thẻ chia sẻ Zalo/Facebook (`og:*`) nằm tĩnh trong `index.html`, phải sửa tay.

## Xem thử trên máy
Trình duyệt chặn `fetch` khi mở file trực tiếp, nên chạy server nhỏ:
```
node tools/serve.js     # mở http://localhost:8080
```

## Đưa lên GitHub Pages
Push toàn bộ thư mục lên repo → Settings → Pages → Branch `main` / root. Mọi đường dẫn đều tương đối nên chạy được cả dạng `user.github.io/repo/`.

## Nhận lời chúc (RSVP)
GitHub Pages không có backend. Nếu `rsvp.endpoint` để trống, lời chúc chỉ lưu tạm trên máy khách. Muốn nhận thật: tạo Google Apps Script Web App (hoặc Formspree) rồi dán URL vào `rsvp.endpoint`; form gửi JSON `{Tencuabanlagi, BanlagicuaDauRe, GuiloichucenDauRe, Bancothamdukhong, time}`.

## Ghi chú
- `_dev/` chứa HTML gốc đã tải và script dựng khung; xoá được nếu không cần.
- Bố cục giữ nguyên toạ độ tuyệt đối của bản gốc (420px) và co giãn bằng `transform: scale`; trên PC thiệp hiện ở cột giữa 520px, nền hai bên là ảnh bìa làm mờ.
