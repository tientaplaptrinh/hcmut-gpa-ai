import React, { useEffect, useState } from 'react';

interface NumericDraftInputProps {
  value: number;
  min: number;
  max: number;
  step?: number;
  decimals?: number;
  onCommit: (val: number) => void;
  className?: string;
  id?: string;
  'data-testid'?: string;
  'aria-label'?: string;
}

/**
 * Controlled numeric input with local draft text buffer so clearing / typing decimals
 * never snaps back while parent async state (like live GPA API calls) settles.
 */
export const NumericDraftInput: React.FC<NumericDraftInputProps> = ({
  value,
  min,
  max,
  step = 0.1,
  decimals = 1,
  onCommit,
  className = '',
  id,
  'data-testid': dataTestId,
  'aria-label': ariaLabel,
}) => {
  const [focused, setFocused] = useState(false);
  const [draft, setDraft] = useState(() => value.toFixed(decimals));

  useEffect(() => {
    if (!focused) {
      setDraft(Number.isFinite(value) ? String(value) : '');
    }
  }, [value, focused]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setDraft(raw);
    if (raw.trim() === '' || raw.endsWith('.')) return;
    const parsed = parseFloat(raw.replace(',', '.'));
    if (!Number.isNaN(parsed)) {
      const clamped = Math.max(min, Math.min(max, parsed));
      onCommit(clamped);
    }
  };

  const handleBlur = () => {
    setFocused(false);
    const parsed = parseFloat(draft.replace(',', '.'));
    if (Number.isNaN(parsed)) {
      setDraft(Number.isFinite(value) ? String(value) : String(min));
      return;
    }
    const clamped = Math.max(min, Math.min(max, parsed));
    const rounded = Number(clamped.toFixed(decimals));
    setDraft(String(rounded));
    onCommit(rounded);
  };

  return (
    <input
      id={id}
      data-testid={dataTestId}
      aria-label={ariaLabel}
      type="number"
      min={min}
      max={max}
      step={step}
      value={draft}
      onFocus={() => setFocused(true)}
      onChange={handleChange}
      onBlur={handleBlur}
      className={className}
    />
  );
};
