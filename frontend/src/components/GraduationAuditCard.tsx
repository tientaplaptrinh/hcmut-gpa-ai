import React from 'react';
import { ShieldAlert, CheckCircle2, AlertTriangle, ClipboardCheck } from 'lucide-react';
import type { GraduationAudit } from '../types';

interface GraduationAuditCardProps {
  audit?: GraduationAudit | null;
}

export const GraduationAuditCard: React.FC<GraduationAuditCardProps> = ({ audit }) => {
  if (!audit) return null;

  const isWarn = audit.academic_warning_level === 'WARNING';
  const isWatch = audit.academic_warning_level === 'WATCH';

  const bannerClasses = isWarn
    ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
    : isWatch
    ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200'
    : 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200';

  return (
    <div
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-xs space-y-3.5"
      data-testid="graduation-audit-card"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="w-4 h-4 text-[#034EA2] dark:text-sky-400" />
          <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
            Kiểm tra Điều kiện Tốt nghiệp &amp; Cảnh báo Học vụ ĐHBK
          </h3>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${bannerClasses}`}
        >
          {isWarn ? (
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
          ) : isWatch ? (
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          ) : (
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          )}
          <span>{audit.academic_warning_vi}</span>
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700">
          <div className="text-slate-500 dark:text-slate-400 font-semibold">TC Bắt buộc Đạt</div>
          <div className="text-sm font-extrabold text-slate-900 dark:text-white mt-0.5">
            {audit.compulsory_completed_credits} / {audit.compulsory_total_credits} TC
          </div>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700">
          <div className="text-slate-500 dark:text-slate-400 font-semibold">TC Tự chọn Đạt</div>
          <div className="text-sm font-extrabold text-slate-900 dark:text-white mt-0.5">
            {audit.elective_completed_credits} / {audit.elective_required_credits} TC
          </div>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700">
          <div className="text-slate-500 dark:text-slate-400 font-semibold">GDTC (Thể chất)</div>
          <div className="text-sm font-extrabold text-slate-900 dark:text-white mt-0.5">
            {audit.pe_completed_count} / {audit.pe_required_count} học phần
          </div>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700">
          <div className="text-slate-500 dark:text-slate-400 font-semibold">GDQP &amp; Anh văn</div>
          <div className="text-sm font-extrabold text-slate-900 dark:text-white mt-0.5">
            {audit.gdqp_completed ? 'Đạt GDQP' : 'Chưa GDQP'} • AV {audit.english_completed_count}/
            {audit.english_required_count}
          </div>
        </div>

        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 col-span-2 sm:col-span-1">
          <div className="text-slate-500 dark:text-slate-400 font-semibold">Môn nợ cần học lại</div>
          <div
            className={`text-sm font-extrabold mt-0.5 ${
              audit.failed_courses_pending_retake.length > 0
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-emerald-600 dark:text-emerald-400'
            }`}
          >
            {audit.failed_courses_pending_retake.length > 0
              ? audit.failed_courses_pending_retake.join(', ')
              : 'Không có môn nợ'}
          </div>
        </div>
      </div>
    </div>
  );
};
