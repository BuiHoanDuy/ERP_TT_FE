export const toYmd = (d: Date) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

export const deriveDateRangeFromColFilter = (
  value: string
): { fromDateParam?: string; toDateParam?: string } => {
  if (!value) return {};
  const parts = String(value)
    .split(/[^0-9]+/)
    .filter(Boolean);
  if (parts.length === 0) return {};
  const fromTs = Number(parts[0]);
  const toTs = parts[1] ? Number(parts[1]) : undefined;
  const fromDateParam = !Number.isNaN(fromTs)
    ? toYmd(new Date(fromTs))
    : undefined;
  const toDateParam =
    toTs !== undefined && !Number.isNaN(toTs)
      ? toYmd(new Date(toTs))
      : undefined;
  return { fromDateParam, toDateParam };
};
