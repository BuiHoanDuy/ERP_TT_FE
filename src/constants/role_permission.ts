export const PERMISSION_TYPES = ["Read", "Create", "Update", "Delete"] as const;

export const PERMISSION_LABELS: Record<
  (typeof PERMISSION_TYPES)[number],
  string
> = {
  Read: "XEM",
  Create: "THÊM",
  Update: "SỬA",
  Delete: "XÓA",
};
