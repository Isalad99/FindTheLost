import { useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { useAuthStore } from "../../stores/useAuthStore";
import { useCreateClue } from "../../hooks/useReportMutations";
import ErrorNotice from "./ErrorNotice";
import { inputClass, primaryButtonClass } from "./utils";

const MESSAGE_MAX_LENGTH = 1000;

// สไตล์ช่องสีเทา ใช้เมื่อยังไม่ได้ล็อกอิน (เหมือนช่อง "ส่งในนาม")
const lockedInputClass =
  "w-full rounded-xl border border-gray-300 bg-gray-200/80 px-3.5 py-2.5 text-sm text-gray-600 cursor-not-allowed";

/**
 * ฟอร์มส่งเบาะแส
 * ผู้ส่งถูกล็อกเป็นผู้ใช้ที่ล็อกอินอยู่เท่านั้น (เลือกคนอื่นไม่ได้)
 */
export default function ClueForm({ reportId }: { reportId: number }) {
  const user = useAuthStore((s) => s.user);
  const createClue = useCreateClue(reportId);

  const [message, setMessage] = useState("");
  const [location, setLocation] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [showTel, setShowTel] = useState(false);

  // ผู้ใช้ต้องมีเบอร์โทรในโปรไฟล์ถึงจะเลือกแสดงเบอร์ได้
  const hasTel = Boolean(user?.tel?.trim());

  const selectedUserId = user?.id ?? null;
  // ยังไม่ล็อกอิน → ล็อกทุกช่องเป็นสีเทา กรอกไม่ได้
  const locked = user === null;
  const fieldClass = locked ? lockedInputClass : inputClass;
  const canSubmit =
    message.trim().length > 0 &&
    selectedUserId !== null &&
    !createClue.isPending;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit || selectedUserId === null) return;

    createClue.mutate(
      {
        message: message.trim(),
        location: location.trim(),
        imageUrl: imageUrl.trim(),
        showTel: hasTel && showTel,
        reportId,
        userId: selectedUserId,
      },
      {
        onSuccess: () => {
          setMessage("");
          setLocation("");
          setImageUrl("");
          setShowTel(false);
        },
      },
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white/80 rounded-[28px] border border-blue-100/60 p-5 md:p-6 mb-6"
      aria-labelledby="clue-form-heading"
    >
      <h4 id="clue-form-heading" className="font-bold text-gray-900 mb-3">
        ส่งเบาะแส
      </h4>

      <div className="space-y-3">
        <div>
          <label
            htmlFor="clue-user"
            className="block text-xs font-semibold text-gray-700 mb-1"
          >
            ส่งในนาม
          </label>
          <input
            id="clue-user"
            type="text"
            value={user ? user.name : "กรุณาเข้าสู่ระบบก่อนส่งเบาะแส"}
            readOnly
            disabled
            className={lockedInputClass}
          />
        </div>

        <div>
          <label
            htmlFor="clue-message"
            className="block text-xs font-semibold text-gray-700 mb-1"
          >
            ข้อความเบาะแส <span className="text-red-600">*</span>
          </label>
          <textarea
            id="clue-message"
            rows={8}
            maxLength={MESSAGE_MAX_LENGTH}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            disabled={locked || createClue.isPending}
            placeholder="เช่น เห็นคล้ายในรูปที่ตลาดนัดเมื่อเช้านี้"
            className={`${fieldClass} resize-none`}
          />
          <p
            className={`mt-1 text-right text-xs ${
              message.length >= MESSAGE_MAX_LENGTH
                ? "text-red-600"
                : "text-gray-500"
            }`}
            aria-live="polite"
          >
            {message.length}/{MESSAGE_MAX_LENGTH}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="clue-location"
              className="block text-xs font-semibold text-gray-700 mb-1"
            >
              สถานที่ที่พบ (ถ้ามี)
            </label>
            <input
              id="clue-location"
              type="text"
              maxLength={300}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              disabled={locked || createClue.isPending}
              className={fieldClass}
            />
          </div>
          <div>
            <label
              htmlFor="clue-image"
              className="block text-xs font-semibold text-gray-700 mb-1"
            >
              ลิงก์รูปภาพ (ถ้ามี)
            </label>
            <input
              id="clue-image"
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              disabled={locked || createClue.isPending}
              placeholder="https://..."
              className={fieldClass}
            />
          </div>
        </div>
      </div>

      <div className="mt-3">
        <label
          className={`inline-flex items-center gap-2 text-sm ${
            locked || !hasTel
              ? "text-gray-400 cursor-not-allowed"
              : "text-gray-800 cursor-pointer"
          }`}
        >
          <input
            type="checkbox"
            checked={hasTel && showTel}
            onChange={(e) => setShowTel(e.target.checked)}
            disabled={locked || !hasTel || createClue.isPending}
            className="w-4 h-4 accent-black"
          />
          ยินยอมที่จะแสดงเบอร์โทรของฉันใต้ชื่อ
        </label>
        {!locked && !hasTel && (
          <p className="mt-1 text-xs text-gray-500">
            บัญชีนี้ยังไม่มีเบอร์โทร จึงเลือกแสดงเบอร์ไม่ได้
          </p>
        )}
      </div>

      <ErrorNotice error={createClue.error} />

      <div className="mt-4 flex justify-end">
        <button
          type="submit"
          disabled={!canSubmit}
          className={primaryButtonClass}
        >
          <Send className="w-4 h-4" aria-hidden />
          {createClue.isPending ? "กำลังส่ง..." : "ส่งเบาะแส"}
        </button>
      </div>
    </form>
  );
}
