import { Link } from 'react-router';
import { Search } from 'lucide-react';
import Photo from './report/Photo';

const HERO_IMAGE_URL = 'https://www.conwayhumane.org/wp-content/uploads/2021/03/GettyImages-137068117-6f02b63483df4a2eb95d51bb9b487d0f-768x517.jpg';

export default function HeroBanner() {
  return (
    <div className="bg-[#f0f8ff] rounded-[32px] p-8 md:p-10 mb-10 flex flex-col md:flex-row items-center justify-between gap-8 border border-blue-100/60 shadow-sm">
      {/* ฝั่งซ้าย */}
      <div className="flex-1 max-w-lg">
        <h1 className="text-2xl md:text-3xl font-extrabold text-[#1a1a1a] tracking-tight leading-snug mb-3">
          หาทุกสิ่งที่หายไปของคุณ
        </h1>

        <p className="text-sm md:text-base text-gray-600 leading-relaxed mb-6">
          ศูนย์รวมการแจ้งคนหาย สัตว์เลี้ยงหาย และสิ่งของสูญหาย
          ร่วมส่งเบาะแสและช่วยเหลือเพื่อพาสิ่งสำคัญกลับคืนสู่ครอบครัวอย่างปลอดภัย
        </p>

        {/* ปุ่มแจ้งหาย */}
        <Link
          to="/my-lost"
          className="inline-flex items-center gap-2 bg-[#1a1a1a] hover:bg-black text-white text-sm md:text-base font-medium px-5 py-2.5 rounded-xl transition-all shadow-sm hover:shadow cursor-pointer"
        >
          <Search className="w-4 h-4 text-white" />
          <span>แจ้งหาย</span>
        </Link>
      </div>

      {/* ฝั่งขวา */}
      <Photo
        src={HERO_IMAGE_URL}
        alt="FindTheLost"
        className="w-full md:w-72 lg:w-80 h-56 md:h-64 rounded-[26px] shrink-0 shadow-inner"
      />
    </div>
  );
}
