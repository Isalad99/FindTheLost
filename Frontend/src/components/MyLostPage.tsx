import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router";
import { Plus } from "lucide-react";
import { getMyReports } from "../services/api";
import { useCreateReport } from "../hooks/useReportMutations";
import { useAuthStore } from "../stores/useAuthStore";
import type { LostReport } from "../types";
import MyLostCard from "./mylost/MyLostCard";
import ReportFormModal from "./mylost/ReportFormModal";

/**
 * หน้า My Lost (/my-lost): รายการแจ้งหายที่ผู้ใช้ที่ login อยู่เป็นคนสร้าง
 * - ปุ่ม Add เปิด popup เพิ่มรายการใหม่ (POST /api/reports)
 * - แต่ละการ์ดเปลี่ยนสถานะ / แก้ไข / ลบ ได้ (ดู MyLostCard)
 * ข้อมูลมาจาก GET /api/users/:userId/reports (query key ['my-reports', userId])
 */
export default function MyLostPage() {
  const user = useAuthStore((s) => s.user);
  const [adding, setAdding] = useState(false);
  const createReport = useCreateReport();

  const { data: reports = [], isLoading, isError, refetch } = useQuery<LostReport[]>({
    queryKey: ["my-reports", user?.id],
    queryFn: () => getMyReports(user!.id),
    enabled: user !== null,
  });

  const closeAdd = () => {
    createReport.reset();
    setAdding(false);
  };

  // ยังไม่ login → แสดงข้อความในหน้านี้ พร้อมปุ่มไปหน้า Login
  // (ส่ง from ไปด้วย เพื่อให้ LoginPage พากลับมา /my-lost หลัง login สำเร็จ)
  if (!user) {
    return (
      <div className="text-center py-16 bg-white/70 rounded-3xl border border-gray-200">
        <p className="font-semibold text-gray-800">กรุณาเข้าสู่ระบบเพื่อแจ้งหายและดูรายการแจ้งหายของคุณ</p>
        <Link
          to="/login"
          state={{ from: "/my-lost" }}
          className="inline-block mt-4 px-5 py-2 rounded-full text-sm font-semibold bg-[#6b8cff] text-white hover:bg-[#5476f0] transition-colors"
        >
          เข้าสู่ระบบ
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-16 max-w-3xl">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-[#1a1a1a]">My lost</h1>
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="inline-flex items-center gap-1 px-8 py-1.5 rounded-full bg-[#6b8cff] text-white text-sm font-semibold hover:bg-[#5476f0] transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden />
          Add
        </button>
      </div>

      {isLoading ? (
        <div className="space-y-4" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-44 bg-[#f0f8ff] rounded-[28px] border border-gray-200 animate-pulse" />
          ))}
        </div>
      ) : isError ? (
        <div className="text-center py-12 bg-white/70 rounded-3xl border border-gray-200">
          <p className="font-semibold text-gray-800">โหลดรายการไม่สำเร็จ</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 px-5 py-2 rounded-full text-sm font-medium bg-[#1a1a1a] text-white hover:bg-black transition-colors cursor-pointer"
          >
            ลองอีกครั้ง
          </button>
        </div>
      ) : reports.length === 0 ? (
        <div className="text-center py-16 bg-white/60 rounded-[28px] border border-dashed border-gray-300 text-gray-500">
          ยังไม่มีรายการแจ้งหาย กด <span className="font-semibold text-gray-700">Add</span> เพื่อเพิ่มรายการแรก
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => (
            <MyLostCard key={report.id} report={report} />
          ))}
        </div>
      )}

      {adding && (
        <ReportFormModal
          defaultTel={user.tel}
          pending={createReport.isPending}
          error={createReport.error}
          onClose={closeAdd}
          onSubmit={(input) =>
            createReport.mutate({ ...input, userId: user.id }, { onSuccess: closeAdd })
          }
        />
      )}
    </div>
  );
}
