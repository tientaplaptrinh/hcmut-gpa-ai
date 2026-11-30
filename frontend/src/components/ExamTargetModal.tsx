import React, { useMemo, useState } from 'react';
import { X, Calculator, CheckCircle2, AlertTriangle } from 'lucide-react';

interface ExamTargetModalProps {
  courseCode: string;
  courseName: string;
  targetLetterGrade: string;
  minScore10: number;
  onClose: () => void;
}

const WEIGHT_PRESETS = [
  { label: 'BT 20% + BTL/TN 20% + GK 20% + CK 40%', bt: 20, btl: 20, gk: 20, ck: 40 },
  { label: 'BT/QT 10% + BTL/TN 20% + GK 20% + CK 50%', bt: 10, btl: 20, gk: 20, ck: 50 },
  { label: 'BTL 30% + GK 20% + CK 50%', bt: 0, btl: 30, gk: 20, ck: 50 },
  { label: 'GK 30% + CK 70% (Đề cương Toán/Đại cương)', bt: 0, btl: 0, gk: 30, ck: 70 },
];

export const ExamTargetModal: React.FC<ExamTargetModalProps> = ({
  courseCode,
  courseName,
  targetLetterGrade,
  minScore10,
  onClose,
}) => {
  const [weights, setWeights] = useState({ bt: 20, btl: 20, gk: 20, ck: 40 });
  const [scores, setScores] = useState({ bt: 8.0, btl: 8.0, gk: 7.5 });

  const calc = useMemo(() => {
    const totalW = weights.bt + weights.btl + weights.gk + weights.ck;
    if (totalW <= 0 || weights.ck <= 0) {
      return { valid: false, neededCk: 0, feasible: false, effectiveThreshold: minScore10 };
    }
    // HCMUT rounds final course score to 0.1 (ROUND_HALF_UP): 8.45 rounds to 8.5 (A)
    const effectiveThreshold = Math.max(0, minScore10 - 0.05);
    const currentPoints =
      (weights.bt * scores.bt + weights.btl * scores.btl + weights.gk * scores.gk) / totalW;
    const ckShare = weights.ck / totalW;
    const neededRaw = (effectiveThreshold - currentPoints) / ckShare;
    const neededCk = Math.max(0, Math.ceil(neededRaw * 10) / 10);
    return {
      valid: totalW === 100,
      totalW,
      neededCk,
      feasible: neededCk <= 10.0,
      effectiveThreshold,
    };
  }, [weights, scores, minScore10]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      data-testid="exam-target-modal"
    >
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-lg w-full overflow-hidden">
        <div className="px-5 py-4 bg-gradient-to-r from-[#034EA2] to-[#1488DB] text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5" />
            <div>
              <h3 className="font-bold text-sm sm:text-base">
                Tính Điểm Thi Cuối kỳ Cần đạt — {courseCode}
              </h3>
              <p className="text-xs text-sky-100 truncate max-w-80">{courseName}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs sm:text-sm">
          <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 flex items-center justify-between">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              Mục tiêu từ lộ trình MILP:
            </span>
            <span className="font-extrabold text-[#034EA2] dark:text-sky-300">
              {targetLetterGrade} (Tổng kết ≥ {minScore10.toFixed(1)}, làm tròn từ {calc.effectiveThreshold.toFixed(2)})
            </span>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
              Chọn mẫu trọng số ĐHBK (hoặc tự chỉnh bên dưới):
            </label>
            <select
              onChange={(e) => {
                const idx = Number(e.target.value);
                if (!Number.isNaN(idx) && WEIGHT_PRESETS[idx]) {
                  const p = WEIGHT_PRESETS[idx];
                  setWeights({ bt: p.bt, btl: p.btl, gk: p.gk, ck: p.ck });
                }
              }}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold"
            >
              {WEIGHT_PRESETS.map((p, idx) => (
                <option key={p.label} value={idx}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {(
              [
                { key: 'bt', label: 'Bài tập (BT)' },
                { key: 'btl', label: 'BTL / Thí nghiệm' },
                { key: 'gk', label: 'Giữa kỳ (GK)' },
              ] as const
            ).map((item) => (
              <React.Fragment key={item.key}>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1">
                  <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                    <span>{item.label}</span>
                    <span>{weights[item.key]}%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      max={10}
                      step={0.1}
                      value={scores[item.key]}
                      onChange={(e) =>
                        setScores((s) => ({
                          ...s,
                          [item.key]: Math.max(0, Math.min(10, parseFloat(e.target.value) || 0)),
                        }))
                      }
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-bold text-center"
                    />
                    <input
                      type="number"
                      min={0}
                      max={80}
                      step={5}
                      value={weights[item.key]}
                      aria-label={`Trọng số ${item.label}`}
                      onChange={(e) =>
                        setWeights((w) => ({
                          ...w,
                          [item.key]: Math.max(0, Math.min(100, parseInt(e.target.value || '0', 10))),
                        }))
                      }
                      className="w-16 px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs text-center"
                    />
                  </div>
                </div>
              </React.Fragment>
            ))}

            <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1">
              <div className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Trọng số Thi Cuối kỳ (%)
              </div>
              <input
                type="number"
                min={10}
                max={100}
                step={5}
                value={weights.ck}
                onChange={(e) =>
                  setWeights((w) => ({
                    ...w,
                    ck: Math.max(0, Math.min(100, parseInt(e.target.value || '0', 10))),
                  }))
                }
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 font-bold text-center"
              />
              {!calc.valid && (
                <div className="text-[11px] text-rose-600 font-semibold">
                  Tổng trọng số hiện tại = {calc.totalW}% (cần đúng 100%)
                </div>
              )}
            </div>
          </div>

          <div
            className={`p-4 rounded-xl border-2 flex items-center justify-between ${
              calc.feasible
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800'
                : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {calc.feasible ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
              ) : (
                <AlertTriangle className="w-6 h-6 text-rose-600 dark:text-rose-400 shrink-0" />
              )}
              <div>
                <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Điểm Thi Cuối kỳ (CK) tối thiểu cần đạt:
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {calc.feasible
                    ? 'Hoàn toàn khả thi nếu ôn tập đúng lộ trình.'
                    : 'Vượt quá 10.0 điểm CK — hãy cân nhắc hạ mục tiêu môn này hoặc học cải thiện môn nhẹ khác.'}
                </div>
              </div>
            </div>
            <div
              className={`text-2xl font-extrabold ${
                calc.feasible
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : 'text-rose-700 dark:text-rose-300'
              }`}
            >
              {calc.neededCk.toFixed(1)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
