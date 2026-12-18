# Thiệp cưới online (React + Vite, static page)

Mobile-first (thiết kế 420px, tự phóng theo màn hình; PC hiện cột giữa 520px, nền mờ hai bên).

## Cấu trúc
```
index.html            khung HTML; title/description/og:* tự điền từ content.meta
src/content.js        NỘI DUNG: tên, ngày, địa điểm, ảnh, lời chúc... (chỉ cần sửa file này)
src/App.jsx           ghép các section theo thứ tự từ trên xuống
src/sections/         mỗi màn của thiệp: Hero, Countdown, Calendar, Invitation, Events, Album, Rsvp, Gift, Thanks, Footer
src/components/       Abs/Txt/Photo (khối định vị theo toạ độ 420px), Section, MusicButton, ThanksModal
src/ring/            nhẫn 3D (three.js): buildRing.js dựng mô hình, RingOverlay.jsx chạy theo cuộn, config.js chỉnh thông số
src/hooks/, src/lib/  đếm ngược, co giãn khung, hiện khi cuộn; tiện ích ngày/lịch
src/styles/           app.css (giao diện), animations.css (hiệu ứng), fonts.css
public/               image/, audio/ (đường dẫn trong content.js tính từ đây)
```

## Sửa nội dung
- Chữ, ngày, link bản đồ, ảnh, nhạc, và cả tiêu đề/mô tả/ảnh chia sẻ Zalo-Facebook (`meta`): `src/content.js`. Khi deploy, điền `meta.siteUrl` để ảnh chia sẻ dùng URL tuyệt đối. Ảnh mới bỏ vào `public/image/`.
- `wedding.date` tự sinh lịch + ngày ở mọi mục; `wedding.countdownTo` là mốc đếm ngược.
- Đổi vị trí/cỡ chữ một phần tử: sửa `top/left/w/h/size` ở section tương ứng (toạ độ px trên khung 420px).
- Thêm/bớt section: sửa `src/App.jsx`.

## Chạy
```
npm install
npm run dev       # http://localhost:5173
npm run build     # xuất ra dist/
npm run preview   # xem thử bản build
```

## Nhẫn 3D
Khi khách cuộn xuống, nhẫn hiện ở phía trên và đứng yên trong khung (viên đá ở chính giữa); khi tiêu đề lịch hiện ở mép dưới màn hình, nhẫn bắt đầu xoay qua lại rồi đáp xuống lịch, ôm trái tim đập ở ngày cưới; khi ngày đó cuộn quá nửa màn hình, nhẫn rời ra, phóng to, xoay qua lại rồi mờ dần. Nhẫn đáp vào lịch: lỗ nhẫn nằm đúng ô ngày cưới (lấy vị trí trực tiếp từ ô có `data-ring-target`, nên tự khớp mọi cỡ màn hình). Lúc mới hiện, ảnh thật `public/image/ring-front.png` (ảnh tách nền) giữ chỗ cho tới khi three.js tải xong, rồi nhẫn 3D thay vào và xoay chậm 360° trong khung (tốc độ: dòng `turn` trong `RingOverlay.jsx`) tới khi bắt đầu rơi. Thông số (thời điểm bắt đầu, kích cỡ, điểm đáp) ở `src/ring/config.js`. three.js chỉ tải khi khách bắt đầu cuộn; máy không có WebGL thì chỉ còn trái tim đập ở ngày cưới; bật "giảm chuyển động" thì nhẫn đứng yên trên ngày cưới.

## Đưa lên GitHub Pages
Đã có sẵn workflow `.github/workflows/deploy.yml`: bật một lần ở Settings → Pages → Source: **GitHub Actions**, sau đó mỗi lần push lên `main` sẽ tự build và deploy. (Hoặc tự `npm run build` rồi đưa `dist/` lên nhánh `gh-pages`.) Đường dẫn tương đối nên chạy được cả dạng `user.github.io/repo/`.

## Nhận lời chúc (RSVP)
GitHub Pages không có backend. Nếu `rsvp.endpoint` để trống, lời chúc chỉ lưu tạm trên máy khách. Muốn nhận thật: tạo Google Apps Script Web App (hoặc Formspree) và dán URL vào `rsvp.endpoint`; form gửi JSON theo `name` của từng field trong `rsvp.fields` + `time`.
