// Phần tính toán của dải sản phẩm cong. Dải là mặt trong của một hình trụ: giữa phẳng, hai đầu cong về phía người xem.

export const SLICES = 16; // CSS không uốn cong được một khung, nên cắt khung thành 16 lát thẳng, mỗi lát xoay một chút
export const ASPECT = 4 / 3; // khung rộng bằng 4/3 chiều cao
const HEIGHT = 250; // khung cao 250px khi cả phần cao 660px, màn cao hay thấp hơn thì phóng theo
const FULL = 660;
const GAP = 0.07; // khe giữa hai khung, so với chiều cao khung
const BEND = 80; // tới mép màn hình thì dải đã cong được 80 độ
const CAM = 1.6; // mắt nhìn cách màn hình 1,6 lần bán kính

/** Chia lấy dư, luôn ra số từ 0 tới m - 1, kể cả khi n âm. */
export const mod = (n, m) => ((n % m) + m) % m;

/** Kích thước dải theo chiều rộng và chiều cao của chỗ chứa nó. w, h, radius, camera là px; unit, pitch, limit là độ. */
export function measure(width, height = FULL) {
  const zoom = Math.max(0.8, Math.min(1.35, height / FULL));
  const h = Math.min(HEIGHT * zoom, (width * 0.55) / ASPECT); // khung không rộng quá 55% màn hình
  const bend = (BEND * Math.PI) / 180;
  const radius = (width * (CAM - 1 + Math.cos(bend))) / (2 * CAM * Math.sin(bend));
  const unit = ((h / radius) * 180) / Math.PI; // một đoạn dài bằng chiều cao khung chiếm bao nhiêu độ
  const pitch = (ASPECT + GAP) * unit; // từ khung này sang khung kế
  const limit = BEND + (ASPECT * unit) / 2; // xoay quá góc này là khung ra hẳn ngoài màn hình
  return { w: h * ASPECT, h, radius, camera: radius * CAM, unit, pitch, limit, count: Math.ceil((2 * limit) / pitch) + 1 };
}

/** Lát thứ i lệch bao nhiêu độ so với giữa khung. unit lấy từ measure. */
export const sliceAngle = (i, unit) => (ASPECT / 2 - ((i + 0.5) * ASPECT) / SLICES) * unit;

/**
 * Khung nào đang chứa món nào, khi dải đã trôi được pos món.
 * k là số thứ tự trên dải vô tận. Khung được dùng lại: trôi khỏi đầu này thì nhận món mới ở đầu kia.
 */
export function place(pos, count, total) {
  const first = Math.ceil(pos - count / 2);
  return Array.from({ length: count }, (_, i) => {
    const k = first + i;
    return { slot: mod(k, count), k, item: mod(k, total) };
  });
}
