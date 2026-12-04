import { ChangeEvent, useEffect, useRef, useState } from 'react';

interface FormattedNumberInputProps {
  id: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  allowDecimal?: boolean;
  placeholder?: string;
  className?: string;
}

function formatWithCommas(raw: string, allowDecimal: boolean): string {
  if (!raw) return '';

  // Keep only digits and optionally the first decimal point
  const cleaned = allowDecimal ? raw.replace(/[^\d.]/g, '') : raw.replace(/\D/g, '');
  if (!cleaned) return '';

  if (allowDecimal) {
    const dotIndex = cleaned.indexOf('.');
    if (dotIndex !== -1) {
      const intRaw = cleaned.slice(0, dotIndex).replace(/^0+(?=\d)/, '') || '0';
      const decRaw = cleaned.slice(dotIndex + 1).replace(/\./g, '');
      const intFormatted = intRaw.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      return `${intFormatted}.${decRaw}`;
    }
  }

  const intNormalized = cleaned.replace(/^0+(?=\d)/, '');
  return intNormalized.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function numberToFormattedString(num: number, allowDecimal: boolean): string {
  if (!Number.isFinite(num) || num === 0) return '';
  return formatWithCommas(String(num), allowDecimal);
}

export function FormattedNumberInput({
  id,
  value,
  onChange,
  min = 0,
  max,
  allowDecimal = true,
  placeholder = '0',
  className = '',
}: FormattedNumberInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [displayValue, setDisplayValue] = useState<string>(() =>
    numberToFormattedString(value, allowDecimal)
  );
  const [isFocused, setIsFocused] = useState(false);

  // Sync display when value changes externally (e.g. currency switch, quick buttons, reset, load plan)
  useEffect(() => {
    const currentNumeric = Number(displayValue.replace(/,/g, ''));
    if (!isFocused || (Number.isFinite(value) && value !== currentNumeric)) {
      // Avoid stripping a trailing decimal point while user is actively typing "350." or "0.0"
      if (isFocused && displayValue.endsWith('.') && currentNumeric === value) {
        return;
      }
      if (isFocused && /\.\d*0$/.test(displayValue) && currentNumeric === value) {
        return;
      }
      setDisplayValue(numberToFormattedString(value, allowDecimal));
    }
  }, [value, allowDecimal, isFocused, displayValue]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const cursorBefore = e.target.selectionStart ?? raw.length;

    // Count meaningful characters (digits + dot) before the cursor to restore position after comma formatting
    const meaningfulBeforeCursor = raw
      .slice(0, cursorBefore)
      .replace(allowDecimal ? /[^\d.]/g : /\D/g, '').length;

    const formatted = formatWithCommas(raw, allowDecimal);
    setDisplayValue(formatted);

    // Parse numeric value without forcing min upward while typing
    const stripped = formatted.replace(/,/g, '');
    let parsed = stripped === '' || stripped === '.' ? 0 : Number(stripped);
    if (!Number.isFinite(parsed) || parsed < 0) parsed = 0;
    if (typeof max === 'number' && parsed > max) parsed = max;

    onChange(parsed);

    // Restore caret position accurately across inserted/removed commas
    window.requestAnimationFrame(() => {
      const el = inputRef.current;
      if (!el) return;
      if (meaningfulBeforeCursor === 0) {
        el.setSelectionRange(0, 0);
        return;
      }
      let count = 0;
      let nextPos = formatted.length;
      for (let i = 0; i < formatted.length; i += 1) {
        if (formatted[i] !== ',') {
          count += 1;
        }
        if (count >= meaningfulBeforeCursor) {
          nextPos = i + 1;
          break;
        }
      }
      el.setSelectionRange(nextPos, nextPos);
    });
  };

  const handleBlur = () => {
    setIsFocused(false);
    const clamped = value < min ? min : value;
    if (clamped !== value) {
      onChange(clamped);
    }
    setDisplayValue(numberToFormattedString(clamped, allowDecimal));
  };

  return (
    <input
      ref={inputRef}
      id={id}
      type="text"
      inputMode="decimal"
      autoComplete="off"
      placeholder={placeholder}
      value={displayValue}
      onFocus={() => setIsFocused(true)}
      onBlur={handleBlur}
      onChange={handleChange}
      className={className}
    />
  );
}
