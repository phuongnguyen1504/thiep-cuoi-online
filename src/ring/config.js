/** Độ dày vòng và bán kính ngoài của nhẫn (đơn vị mô hình: bán kính lỗ nhẫn = 1) – ảnh nhẫn và nhẫn 3D dùng chung để khớp kích cỡ. */
export const RING_THICK = 0.15
export const RING_OUTER = 1 + RING_THICK

/** Thông số hiệu ứng nhẫn – chỉnh ở đây (đơn vị "design px" = px trên khung thiệp 420px, trừ khi ghi khác). */
export const RING = {
  // Giai đoạn 0: hiện ra và đứng yên trong khung (cố định trên màn hình, viên đá ở giữa)
  startAt: 0.05, //    bắt đầu hiện khi cuộn được bao nhiêu × chiều cao màn hình
  fade: 0.12, //       thời gian hiện dần (× chiều cao màn hình)
  startY: 0.22, //     vị trí y lúc bắt đầu (× chiều cao màn hình)
  startR: 46, //       bán kính lỗ nhẫn lúc bắt đầu
  startPitch: 1.74,//  góc nhìn của nhẫn 3D lúc bắt đầu (rad), khớp với ảnh nhẫn chính diện
  photoUntil: 0.14, // ảnh nhẫn thật mờ dần nhường chỗ cho nhẫn 3D trong khoảng t = 0 → giá trị này
  photoDy: 0, //       dịch ảnh nhẫn lên/xuống (× bề rộng ảnh) để khớp tâm nhẫn 3D
  // Giai đoạn 1: bắt đầu xoay khi tiêu đề lịch (Tháng 12 - 2027) hiện ở mép dưới màn hình, rồi rơi xuống ngày cưới
  spinAt: 1.0, //      vị trí tiêu đề lịch (× chiều cao màn hình, 1 = mép dưới) khi nhẫn bắt đầu xoay
  landAt: 0.7, //      nhẫn "đáp" xuống ngày cưới khi ngày đó nằm ở vị trí này (0 = đỉnh, 1 = đáy màn hình)
  // Giai đoạn 2: nằm cố định trên ngày cưới
  endR: 18, //         bán kính lỗ nhẫn khi ôm ngày cưới (trái tim đập nằm trong lỗ; viên đá có thể che một phần số ở hàng trên)
  endPitch: 0.15, //   góc ngửa khi nằm trên ngày (rad); gần 0 để lỗ nhẫn tròn
  // Giai đoạn 3: ngày cưới cuộn quá nửa màn hình → nhẫn rời ngày, phóng to, xoay qua lại rồi mờ dần
  releaseRows: 2, //   nhẫn rời ngày khi hàng chứa ngày cưới cách mép trên màn hình đúng số hàng này (2 = khi mép trên chạm hàng có số 12)
  rowH: 31, //         chiều cao một hàng lịch (px thiết kế)
  exitDist: 1.0, //    quãng cuộn (× chiều cao màn hình) cho giai đoạn này
  bigR: 80, //         bán kính lỗ nhẫn khi phóng to nhất
  cellW: 50, //        bề rộng ô ngày trong lịch (để suy ra tỉ lệ phóng)
}
