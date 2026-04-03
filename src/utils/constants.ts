export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/jpg",
  "image/heic",
  "image/heif",
];
export const MAX_IMAGE_SIZE_MB = 5;
export const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;

export const ACCEPTED_IMPORT_FILE_TYPES = [".csv", ".xlsx", ".xlsm"];
export const MAX_IMPORT_FILE_SIZE = 5 * 1024 * 1024;

export const IMPORT_STAGES = [
  "uploading",
  "processing",
  "importing",
  "finished",
] as const;

export const STATUS = {
  ACTIVE: "ACT",
  INACTIVE: "INA",
  ACTIVATING: "ACTG",
  PENDING: "PND",
  BANNED: "BAN",
  DELETED: "DEL",
  EXPIRED: "EXP",
  REVOKED: "REV",
};

export const CUSTOMER_TYPE_OPTIONS = [
  { label: "Cá nhân", value: "INDIVIDUAL" },
  { label: "Tổ chức", value: "ORGANIZATION" },
];

export const STATUS_LABELS = {
  [STATUS.ACTIVE]: "Đang hoạt động",
  [STATUS.INACTIVE]: "Không hoạt động",
  [STATUS.BANNED]: "Bị cấm",
  [STATUS.PENDING]: "Đang chờ",
  [STATUS.EXPIRED]: "Hết hạn",
  [STATUS.REVOKED]: "Bị thu hồi",
};

export const ROLE_STATUS_OPTIONS = [
  { value: STATUS.ACTIVE, label: STATUS_LABELS[STATUS.ACTIVE] },
  { value: STATUS.INACTIVE, label: STATUS_LABELS[STATUS.INACTIVE] },
];
export type ImportStage = (typeof IMPORT_STAGES)[number];

export const ALL_IMPORT_STAGES = ["selecting", ...IMPORT_STAGES] as const;
export type AllImportStage = (typeof ALL_IMPORT_STAGES)[number];
