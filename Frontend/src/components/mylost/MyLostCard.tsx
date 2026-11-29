import { useState } from "react";
import { Link } from "react-router";
import { Pencil, Trash2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useDeleteReport,
  useUpdateReport,
  useUpdateReportStatus,
} from "../../hooks/useReportMutations";
import type { LostReport } from "../../types";
import Photo from "../report/Photo";
import ConfirmDialog from "./ConfirmDialog";
import ReportFormModal from "./ReportFormModal";
import { STATUS_LABEL, TYPE_LABEL } from "./labels";

type OpenDialog = "status" | "edit" | "delete" | null;

/**
 * การ์ด 1 รายการในหน้า My Lost: รูป + ชื่อ + Type + Status
 * ปุ่มสถานะมุมขวาล่าง (กดแล้วถามยืนยันก่อนเปลี่ยน), ปุ่มแก้ไข/ลบมุมขวาบน
 * แต่ละการ์ดถือ mutation ของตัวเอง เพราะ hook ใน useReportMutations ผูกกับ reportId ตอนสร้าง
 */
export default function MyLostCard({ report }: { report: LostReport }) {
  const [open, setOpen] = useState<OpenDialog>(null);
  const queryClient = useQueryClient();

  const statusMutation = useUpdateReportStatus(report.id);
  const updateMutation = useUpdateReport(report.id);
  const deleteMutation = useDeleteReport(report.id);

  const isFound = report.status === "FOUND";
  const nextStatus = isFound ? "LOST" : "FOUND";

  // ล้าง error เก่าของ mutation ทุกครั้งที่ปิด popup ไม่ให้ค้างไปโผล่ตอนเปิดครั้งถัดไป
  const close = () => {
    statusMutation.reset();
    updateMutation.reset();
    deleteMutation.reset();
    setOpen(null);
  };

  return (
    <article className="relative bg-[#f0f8ff] rounded-[28px] border border-gray-300 shadow-sm p-4 sm:p-5 flex gap-5 min-h-44">
      <Link to={`/reports/${report.id}`} className="shrink-0 self-start" title="ดูรายละเอียด">
        <Photo src={report.imageUrl} alt={report.title} className="w-28 h-28 sm:w-36 sm:h-36 rounded-md" />
      </Link>

      <div className="flex-1 min-w-0 flex flex-col">
        <div className="pr-16">
          <Link
            to={`/reports/${report.id}`}
            className="block text-lg font-medium text-[#1a1a1a] hover:underline truncate"
            title={report.title}
          >
            {report.title}
          </Link>
          <p className="mt-1.5 text-sm font-medium text-gray-800">Type: {TYPE_LABEL[report.category]}</p>
          <p className="mt-1 text-sm font-medium text-gray-800">Status : {STATUS_LABEL[report.status]}</p>
        </div>

        <div className="mt-auto pt-4 flex justify-end">
          <button
            type="button"
            onClick={() => setOpen("status")}
            title={`เปลี่ยนสถานะเป็น ${STATUS_LABEL[nextStatus]}`}
            className={`w-32 py-1.5 rounded-full text-sm font-semibold transition-colors cursor-pointer ${
              isFound
                ? "bg-[#6b8cff] text-white hover:bg-[#5476f0]"
                : "bg-white border border-red-500 text-red-600 hover:bg-red-50"
            }`}
          >
            {STATUS_LABEL[report.status]}
          </button>
        </div>
      </div>

      {/* ปุ่มแก้ไข / ลบ มุมขวาบน */}
      <div className="absolute top-3 right-3 flex gap-1">
        <button
          type="button"
          onClick={() => setOpen("edit")}
          aria-label={`แก้ไข ${report.title}`}
          title="แก้ไข"
          className="p-2 rounded-full text-gray-600 hover:bg-white hover:text-blue-700 transition-colors cursor-pointer"
        >
          <Pencil className="w-4 h-4" aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => setOpen("delete")}
          aria-label={`ลบ ${report.title}`}
          title="ลบ"
          className="p-2 rounded-full text-gray-600 hover:bg-white hover:text-red-600 transition-colors cursor-pointer"
        >
          <Trash2 className="w-4 h-4" aria-hidden />
        </button>
      </div>

      {open === "status" && (
        <ConfirmDialog
          title={
            <>
              Change Status to{" "}
              <span className={isFound ? "text-red-600" : "text-blue-600"}>{STATUS_LABEL[nextStatus]}</span>?
            </>
          }
          pending={statusMutation.isPending}
          error={statusMutation.error}
          onCancel={close}
          onConfirm={() => statusMutation.mutate(nextStatus, { onSuccess: close })}
        />
      )}

      {open === "edit" && (
        <ReportFormModal
          report={report}
          pending={updateMutation.isPending}
          error={updateMutation.error}
          onClose={close}
          onSubmit={(input) => updateMutation.mutate(input, { onSuccess: close })}
        />
      )}

      {open === "delete" && (
        <ConfirmDialog
          title={
            <>
              Delete <span className="text-red-600 break-words">{report.title}</span>?
              <span className="block mt-2 text-sm font-normal text-gray-600">
                เบาะแสทั้งหมดของรายการนี้จะถูกลบด้วย และย้อนกลับไม่ได้
              </span>
            </>
          }
          confirmLabel="Delete"
          pending={deleteMutation.isPending}
          error={deleteMutation.error}
          onCancel={close}
          onConfirm={() =>
            deleteMutation.mutate(undefined, {
              onSuccess: () => {
                // ลบ cache หน้ารายละเอียดของรายการนี้ทิ้ง (ไม่มีข้อมูลนี้แล้ว)
                queryClient.removeQueries({ queryKey: ["report", report.id], exact: true });
                close();
              },
            })
          }
        />
      )}
    </article>
  );
}
