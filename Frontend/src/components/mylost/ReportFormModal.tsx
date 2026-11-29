import { useState, type FormEvent, type ReactNode } from "react";
import type { Category, LostReport, UpdateReportInput } from "../../types";
import ErrorNotice from "../report/ErrorNotice";
import { toDatetimeLocal } from "../report/utils";
import Modal from "./Modal";
import { TYPE_LABEL } from "./labels";

interface ReportFormModalProps {
  /** ไม่ส่ง = โหมดเพิ่มใหม่ (Add Lost) / ส่งมา = โหมดแก้ไข (Edit Lost) กรอกค่าเดิมไว้ให้ */
  report?: LostReport;
  /** ค่าเริ่มต้นช่อง Contact ตอนเพิ่มใหม่ (เบอร์ของผู้ใช้ที่ login อยู่) */
  defaultTel?: string | null;
  pending: boolean;
  error: unknown;
  onSubmit: (input: UpdateReportInput) => void;
  onClose: () => void;
}

const fieldClass =
  "w-full px-4 py-2 text-sm rounded-full bg-white text-gray-900 border border-transparent placeholder:text-gray-400 focus:outline-none focus:border-blue-400 disabled:opacity-60";
const areaClass = fieldClass.replace("rounded-full", "rounded-2xl") + " resize-none";

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-[#1a1a1a] mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );
}

/**
 * popup ฟอร์ม Add Lost / Edit Lost (หน้า My Lost)
 * ตัวฟอร์มไม่เรียก API เอง แต่ส่งข้อมูลกลับผ่าน onSubmit ให้หน้าที่เปิดเป็นคนเลือก mutation (create หรือ update)
 */
export default function ReportFormModal({
  report,
  defaultTel,
  pending,
  error,
  onSubmit,
  onClose,
}: ReportFormModalProps) {
  const isEdit = report !== undefined;

  const [title, setTitle] = useState(report?.title ?? "");
  const [category, setCategory] = useState<Category | "">(report?.category ?? "");
  const [lostDate, setLostDate] = useState(report ? toDatetimeLocal(report.lostDate) : "");
  const [description, setDescription] = useState(report?.description ?? "");
  const [lastSeenLocation, setLastSeenLocation] = useState(report?.lastSeenLocation ?? "");
  const [contactTel, setContactTel] = useState(report?.contactTel ?? defaultTel ?? "");
  const [imageUrl, setImageUrl] = useState(report?.imageUrl ?? "");

  // รูปภาพไม่บังคับ ช่องอื่นต้องกรอกครบ (ตรงกับที่ Backend ตรวจด้วย zod)
  const canSubmit =
    title.trim() &&
    category &&
    lostDate &&
    description.trim() &&
    lastSeenLocation.trim() &&
    contactTel.trim() &&
    !pending;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit || !category) return;
    onSubmit({
      title: title.trim(),
      category,
      lostDate: new Date(lostDate).toISOString(),
      description: description.trim(),
      lastSeenLocation: lastSeenLocation.trim(),
      contactTel: contactTel.trim(),
      imageUrl: imageUrl.trim(),
    });
  };

  return (
    <Modal
      labelledBy="lost-form-title"
      onClose={onClose}
      locked={pending}
      className="max-w-lg bg-[#f0f8ff] rounded-[28px] border border-gray-300 px-6 py-6 sm:px-8"
    >
      <form onSubmit={handleSubmit}>
        <h2 id="lost-form-title" className="text-lg font-bold text-[#1a1a1a] mb-5">
          {isEdit ? "Edit Lost" : "Add Lost"}
        </h2>

        <div className="space-y-4">
          <Field id="lost-title" label="Lost Name">
            <input id="lost-title" type="text" maxLength={150} required value={title}
              onChange={(e) => setTitle(e.target.value)} disabled={pending} className={fieldClass} />
          </Field>

          <Field id="lost-type" label="Type">
            <select id="lost-type" required value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              disabled={pending} className={`${fieldClass} cursor-pointer`}>
              <option value="" disabled>เลือกประเภท</option>
              {(Object.keys(TYPE_LABEL) as Category[]).map((c) => (
                <option key={c} value={c}>{TYPE_LABEL[c]}</option>
              ))}
            </select>
          </Field>

          <Field id="lost-date" label="Lost Date">
            <input id="lost-date" type="datetime-local" required value={lostDate}
              // ห้ามเลือกวันในอนาคต เพราะของยังไม่หาย
              max={toDatetimeLocal(new Date().toISOString())}
              onChange={(e) => setLostDate(e.target.value)} disabled={pending} className={fieldClass} />
          </Field>

          <Field id="lost-description" label="Description">
            <textarea id="lost-description" rows={4} maxLength={2000} required value={description}
              onChange={(e) => setDescription(e.target.value)} disabled={pending} className={areaClass} />
          </Field>

          <Field id="lost-location" label="Last seen">
            <textarea id="lost-location" rows={3} maxLength={300} required value={lastSeenLocation}
              onChange={(e) => setLastSeenLocation(e.target.value)} disabled={pending} className={areaClass} />
          </Field>

          <Field id="lost-tel" label="Contact">
            <input id="lost-tel" type="tel" required value={contactTel} placeholder="08x-xxx-xxxx"
              onChange={(e) => setContactTel(e.target.value)} disabled={pending} className={fieldClass} />
          </Field>

          <Field id="lost-image" label="Picture url">
            <input id="lost-image" type="url" value={imageUrl} placeholder="https://... (ไม่บังคับ)"
              onChange={(e) => setImageUrl(e.target.value)} disabled={pending} className={fieldClass} />
          </Field>
        </div>

        <ErrorNotice error={error} />

        <div className="mt-7 flex justify-between gap-4">
          <button type="button" onClick={onClose} disabled={pending}
            className="w-32 py-2 rounded-full bg-[#e8202a] text-white text-sm font-semibold hover:bg-red-700 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed">
            Cancel
          </button>
          <button type="submit" disabled={!canSubmit}
            className="w-32 py-2 rounded-full bg-[#6b8cff] text-white text-sm font-semibold hover:bg-[#5476f0] transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed">
            {pending ? "Saving..." : "Confirm"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
