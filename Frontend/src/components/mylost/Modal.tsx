import { useEffect, useRef, type ReactNode } from "react";

interface ModalProps {
  /** id ของหัวข้อใน popup ใช้ผูก aria-labelledby ให้ screen reader อ่านชื่อ popup */
  labelledBy: string;
  onClose: () => void;
  /** ระหว่างกำลังบันทึก ห้ามปิด popup (กันผู้ใช้ปิดก่อนรู้ผล) */
  locked?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * กรอบ popup กลาง: พื้นหลังมืด + กล่องเนื้อหากลางจอ
 * ปิดได้ด้วยปุ่ม Esc หรือคลิกพื้นหลัง และล็อกการเลื่อนหน้าหลักระหว่างเปิด
 * ใช้โดย ReportFormModal และ ConfirmDialog
 */
export default function Modal({ labelledBy, onClose, locked = false, className = "", children }: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !locked) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, locked]);

  useEffect(() => {
    // ย้าย focus เข้า popup เพื่อให้ใช้คีย์บอร์ดต่อได้ทันที แล้วคืน focus เดิมตอนปิด
    const previous = document.activeElement as HTMLElement | null;
    const firstField = panelRef.current?.querySelector<HTMLElement>("input, select, textarea, button");
    firstField?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
      previous?.focus();
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !locked) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        className={`w-full max-h-[calc(100vh-2rem)] overflow-y-auto shadow-xl ${className}`}
      >
        {children}
      </div>
    </div>
  );
}
