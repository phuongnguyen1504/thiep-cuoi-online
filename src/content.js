/**
 * NỘI DUNG THIỆP – chỉ cần sửa file này (chữ, ngày, đường dẫn ảnh, link bản đồ...).
 * Ảnh/nhạc để trong public/ ; đường dẫn viết tương đối, ví dụ 'image/hero-bg.webp'.
 * Xuống dòng trong văn bản dùng \n.
 */
export default {
  // THÔNG TIN TRANG & CHIA SẺ (Zalo/Facebook/tab trình duyệt) – index.html tự lấy từ đây khi chạy/build.
  meta: {
    title: 'NGỌC DIỄM & VIẾT HUYNH WEDDING',
    description: 'Trân trọng kính mời Quý Khách đến dự và chung vui cùng gia đình chúng tôi!',
    favicon: 'image/og-image.jpg',
    shareImage: 'image/og-image.jpg', // ảnh hiện khi gửi link
    siteUrl: '', // vd 'https://user.github.io/thiep/' – điền khi deploy để Zalo/Facebook nhận ảnh chia sẻ
    themeColor: '#840b1e',
  },

  music: { src: 'audio/music.mp3', autoplay: true },

  wedding: {
    date: '2026-12-27', // YYYY-MM-DD: tự sinh lịch + ngày hiển thị ở các mục
    dateFormat: '{DD}.{MM}.{YYYY}',
    countdownTo: '2026-12-27T11:30:00', // thời điểm đếm ngược
  },

  hero: {
    subtitle: 'the wedding of',
    names: 'Ngọc Diễm & Viết Huynh',
    tagline: 'Ngày trọng đại đang đến gần…',
    background: 'image/hero-bg.webp',
    flower: 'image/flower.webp',
    decor: 'image/hero-decor.webp', // con dấu sáp trên cánh cửa
  },

  countdown: {
    photo: 'image/countdown-photo.webp',
    labels: { day: 'Ngày', hour: 'Giờ', minute: 'Phút', second: 'Giây' },
  },

  calendar: {
    // Lịch tự sinh theo wedding.date, tuần bắt đầu từ thứ Hai.
    titleFormat: 'Tháng {MM} - {YYYY}',
    weekdays: ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
  },

  invitation: {
    intro: 'Trân trọng kính mời Quý Khách\ndành thời gian quý giá tham dự LỄ CƯỚI của',
    names: 'Ngọc Diễm & Viết Huynh',
    bridePhoto: 'image/bride.webp',
    groomPhoto: 'image/groom.webp',
    divider: 'image/divider.png',
    bride: {
      label: 'NHÀ GÁI',
      parent: 'Bà Chu Thị Hiệp',
      address: ['Ấp Hiệp Thọ', 'Xã Dầu Tiếng', 'TP. Hồ Chí Minh'],
    },
    groom: {
      label: 'NHÀ TRAI',
      parent: 'Bà Bùi Thị Thương',
      address: ['29 Nguyễn Trác', 'P. Buôn Ma Thuột', 'Tỉnh Đắk Lắk'],
    },
  },

  // Mỗi phần tử là một thẻ sự kiện (thiết kế hiện tại vừa đúng 2 thẻ).
  events: [
    {
      title: 'lễ vu quy',
      timePrefix: 'được tổ chức vào lúc',
      time: '09:00 - chủ nhật',
      date: '', // để trống = lấy wedding.date
      lunarDate: '(nhằm ngày 29 tháng 11 năm đinh mùi)',
      venue: 'Tại Tư Gia Nhà Gái',
      address: 'Ấp Hiệp Thọ, Xã Dầu Tiếng, TP. Hồ Chí Minh',
      mapButton: 'xem bản đồ',
      mapUrl:
        'https://www.google.com/maps/place/11%C2%B018\'36.9%22N+106%C2%B025\'47.5%22E/@11.310259,106.4272771,1105m/data=!3m2!1e3!4b1!4m4!3m3!8m2!3d11.310259!4d106.429852',
    },
    {
      title: 'buổi tiệc chung vui',
      timePrefix: 'được tổ chức vào lúc',
      time: '11:30 - chủ nhật',
      date: '',
      lunarDate: '(nhằm ngày 29 tháng 11 năm đinh mùi)',
      venue: 'Tại Tư Gia Nhà Gái',
      address: 'Ấp Hiệp Thọ, Xã Dầu Tiếng, TP. Hồ Chí Minh',
      mapButton: 'xem bản đồ',
      mapUrl:
        'https://www.google.com/maps/place/11%C2%B018\'36.9%22N+106%C2%B025\'47.5%22E/@11.310259,106.4272771,1105m/data=!3m2!1e3!4b1!4m4!3m3!8m2!3d11.310259!4d106.429852',
    },
  ],

  album: {
    title: 'Album Hình Cưới',
    // Ảnh cuối cùng là ảnh ngang; các ảnh trước xếp 2 cột (trái→phải, trên→dưới).
    photos: [
      'image/album-1.webp',
      'image/album-2.webp',
      'image/album-3.webp',
      'image/album-4.webp',
      'image/album-5.webp',
      'image/album-6.webp',
      'image/album-7.webp',
    ],
  },

  rsvp: {
    message:
      'Hãy xác nhận sự có mặt của Quý Khách để gia đình chúng tôi chuẩn bị đón tiếp một cách chu đáo nhất. Trân trọng!',
    // Các ô nhập, theo thứ tự hiển thị. `name` là khoá gửi lên endpoint (đừng đổi nếu đã có Google Sheet).
    fields: [
      { name: 'Tencuabanlagi', type: 'text', placeholder: 'Tên của bạn là gì?' },
      { name: 'BanlagicuaDauRe', type: 'text', placeholder: 'Bạn là gì của Dâu Rể?' },
      { name: 'GuiloichucenDauRe', type: 'text', placeholder: 'Gửi lời chúc đến Dâu Rể' },
      {
        name: 'Bancothamdukhong',
        type: 'select',
        placeholder: 'Bạn có tham dự không?',
        options: ['Có, chắc chắn rồi', 'Xin lỗi, tôi không thể tham dự :(('],
      },
    ],
    button: 'GỬI LỜI chúc & XÁC NHẬN',
    // Link Google Apps Script / Formspree nhận lời chúc (xem README). Để trống = chỉ lưu tạm trên máy khách.
    endpoint: '',
    thankTitle: 'Thank you!',
    thankMessage: 'Rất hân hạnh được đón tiếp!',
    thankImage: 'image/countdown-photo.webp',
  },

  gift: {
    title: 'Gửi Quà Mừng Cưới',
    qr: 'image/gift-qr.webp',
    accountName: 'nguyen thi ngoc diem',
    bank: 'ocb',
    message: 'Cảm ơn quý khách đã dành tình cảm và lời chúc hạnh phúc!',
  },

  thanks: {
    photo: 'image/thanks-photo.webp',
    title: 'Lời cảm ơn!',
    message:
      'Cảm ơn quý khách đã dành tình cảm cho gia đình chúng tôi! Sự hiện diện của quý khách chính là món quà ý nghĩa nhất, gia đình chúng tôi vô cùng trân quý khi được cùng quý khách chia sẻ niềm hạnh phúc trong ngày trọng đại này.',
  },

  footer: { text: 'MADE BY ME' },
}
