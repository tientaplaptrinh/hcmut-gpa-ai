import type {
  RoadmapOptimizationResponse,
  RoadmapStrategyPlan,
  StudentCourseRecord,
} from '../types';

export function formatVnd(amount: number): string {
  if (!amount || amount <= 0) return '0 đ';
  if (amount >= 1_000_000) {
    return `${(amount / 1_000_000).toFixed(2).replace(/\.00$/, '')} triệu đ`;
  }
  return `${amount.toLocaleString('vi-VN')} đ`;
}

export function exportRoadmapCsv(
  result: RoadmapOptimizationResponse,
  plan: RoadmapStrategyPlan
): void {
  const rows: string[] = [
    '\uFEFFLoại,Học kỳ,Mã MH,Tên học phần,Tín chỉ,Độ khó AI,Điểm hiện tại,Mục tiêu chữ,Điểm hệ 10 tối thiểu,Học phí ước tính (VNĐ)',
  ];

  for (const r of plan.retake_recommendations) {
    rows.push(
      [
        'Học cải thiện',
        'HK kế tiếp',
        r.course_code,
        `"${r.course_name.replace(/"/g, '""')}"`,
        String(r.credits),
        r.difficulty_score.toFixed(1),
        `${r.old_letter_grade} (${r.old_gpa_4.toFixed(1)})`,
        `${r.target_letter_grade} (${r.target_gpa_4.toFixed(1)})`,
        r.min_score_10.toFixed(1),
        String(r.estimated_retake_tuition_vnd || 0),
      ].join(',')
    );
  }

  for (const rem of plan.remaining_course_plans) {
    rows.push(
      [
        'Môn học mới',
        `HK${rem.recommended_semester}`,
        rem.course_code,
        `"${rem.course_name.replace(/"/g, '""')}"`,
        String(rem.credits),
        rem.difficulty_score.toFixed(1),
        '-',
        `${rem.required_letter_grade} (${rem.required_gpa_4.toFixed(1)})`,
        rem.min_score_10.toFixed(1),
        '0',
      ].join(',')
    );
  }

  const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `hcmut_roadmap_${result.major_code}_${result.cohort}_${plan.strategy_id}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportProfileBackupJson(
  majorCode: string,
  cohort: string,
  completedCourses: StudentCourseRecord[],
  difficultyOverrides: Record<string, number>,
  targetGpa: number
): void {
  const payload = {
    version: 1,
    exported_at: new Date().toISOString(),
    major_code: majorCode,
    cohort,
    target_gpa: targetGpa,
    difficulty_overrides: difficultyOverrides,
    completed_courses: completedCourses,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `bk_gpa_backup_${majorCode}_${cohort}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
