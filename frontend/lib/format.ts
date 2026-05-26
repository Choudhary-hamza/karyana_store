export function formatPKR(n: number): string {
  const hasDecimals = n % 1 !== 0;
  const formatted = hasDecimals
    ? n.toLocaleString("en-PK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : n.toLocaleString("en-PK");
  return `Rs ${formatted}`;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-PK", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}
