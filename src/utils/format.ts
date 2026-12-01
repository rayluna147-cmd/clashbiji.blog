export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatIsoDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toISOString();
}

export function estimateReadingMinutes(text: string): number {
  const clean = text.replace(/[#>*`\-_\[\]()]/g, '').trim();
  const chineseChars = (clean.match(/[\u4e00-\u9fff]/g) || []).length;
  const latinWords = (clean.replace(/[\u4e00-\u9fff]/g, ' ').match(/[A-Za-z0-9_]+/g) || []).length;
  const minutes = Math.ceil(chineseChars / 420 + latinWords / 220);
  return Math.max(2, minutes);
}
