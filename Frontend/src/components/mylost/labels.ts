import type { Category, ReportStatus } from "../../types";

// ข้อความภาษาอังกฤษตาม mockup หน้า My Lost (หน้าอื่นใช้ CATEGORY_LABEL ภาษาไทยใน report/utils.ts)
export const TYPE_LABEL: Record<Category, string> = {
  PERSON: "Person",
  PET: "Pet",
  ITEM: "Item",
};

export const STATUS_LABEL: Record<ReportStatus, string> = {
  LOST: "Not found",
  FOUND: "Founded",
};
