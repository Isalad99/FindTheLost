import type { ReactNode } from "react";
import ErrorNotice from "../report/ErrorNotice";
import Modal from "./Modal";

interface ConfirmDialogProps {
  /** ข้อความคำถาม เช่น Change Status to <b>Found</b>? */
  title: ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
  pending?: boolean;
  error?: unknown;
  confirmLabel?: string;
  cancelLabel?: string;
}

/** popup ยืนยัน Yes / No (ใช้ตอนเปลี่ยนสถานะ และตอนลบรายการในหน้า My Lost) */
export default function ConfirmDialog({
  title,
  onConfirm,
  onCancel,
  pending = false,
  error,
  confirmLabel = "Yes",
  cancelLabel = "No",
}: ConfirmDialogProps) {
  return (
    <Modal
      labelledBy="confirm-title"
      onClose={onCancel}
      locked={pending}
      className="max-w-md bg-white rounded-[28px] border border-blue-400 px-8 py-8"
    >
      <h2 id="confirm-title" className="text-xl font-bold text-center text-[#1a1a1a]">
        {title}
      </h2>

      <ErrorNotice error={error} />

      <div className="mt-8 flex justify-between gap-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={pending}
          className="flex-1 max-w-36 py-2 rounded-full border border-red-500 bg-red-50 text-red-600 text-sm font-medium hover:bg-red-100 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={pending}
          className="flex-1 max-w-36 py-2 rounded-full border border-blue-600 bg-white text-blue-700 text-sm font-medium hover:bg-blue-50 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {pending ? "..." : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
