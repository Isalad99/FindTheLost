import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { getMyClues } from '../services/api';
import { useAuthStore } from '../stores/useAuthStore';
import type { MyClue } from '../types';
import HistoryClueCard from './history/HistoryClueCard';

export default function HistoryPage() {
  const user = useAuthStore((s) => s.user);

  const { data: clues = [], isLoading, isError } = useQuery<MyClue[]>({
    queryKey: ['my-clues', user?.id],
    queryFn: () => getMyClues(user!.id),
    enabled: user !== null,
  });

  if (!user) {
    return (
      <div className="pb-16">
        <h1 className="text-2xl font-extrabold mb-6">ประวัติการแจ้งเบาะแส</h1>
        <div className="text-center py-16 bg-white/70 rounded-3xl border border-gray-200">
          <p className="font-semibold text-gray-800">กรุณาเข้าสู่ระบบเพื่อดูประวัติการแจ้งเบาะแส</p>
          <Link
            to="/login"
            state={{ from: '/history' }}
            className="inline-block mt-4 px-5 py-2 rounded-full text-sm font-semibold bg-[#6b8cff] text-white hover:bg-[#5476f0] transition-colors"
          >
            เข้าสู่ระบบ
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) return <p className="text-gray-500">กำลังโหลด...</p>;
  if (isError) return <p className="text-red-600">โหลดประวัติไม่สำเร็จ</p>;

  return (
    <div className="pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
        <h1 className="text-2xl font-extrabold">ประวัติการแจ้งเบาะแส</h1>
        <span className="text-sm text-gray-500">
          ผู้ใช้งาน: <strong className="text-gray-800">{user.name}</strong>
        </span>
      </div>

      {clues.length === 0 ? (
        <p className="text-gray-500">คุณยังไม่เคยแจ้งเบาะแสให้เคสใดเลย</p>
      ) : (
        <ul className="space-y-4">
          {clues.map((clue) => (
            <HistoryClueCard key={clue.id} clue={clue} />
          ))}
        </ul>
      )}
    </div>
  );
}