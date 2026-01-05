export const toHuruf = (angka: number) => {
  if (angka >= 85) return "A";
  if (angka >= 80) return "A-";
  if (angka >= 75) return "B+";
  if (angka >= 70) return "B";
  if (angka >= 65) return "C+";
  if (angka >= 60) return "C";
  if (angka >= 50) return "D";
  return "E";
};

export const hitungIP = (list: { nilaiAngka: number }[]) => {
  if (!list?.length) return 0;
  const avg = list.reduce((a, c) => a + (c.nilaiAngka || 0), 0) / list.length;
  const ip = Math.round((avg / 25) * 100) / 100; // skala 0..4, 2 desimal
  return Math.min(4, Math.max(0, ip));
};
