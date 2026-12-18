import {
  Bird,
  Coffee,
  Delete,
  Fish,
  Flower2,
  Heart,
  Leaf,
  Moon,
  RotateCcw,
  Star,
  Sun,
} from 'lucide-react';
import { RECOVERY_SYMBOLS } from '../../services/salesLedger.js';

const KEYPAD = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', 'back'];

const SYMBOL_ICONS = {
  flower: Flower2,
  sun: Sun,
  moon: Moon,
  star: Star,
  leaf: Leaf,
  tea: Coffee,
  bird: Bird,
  fish: Fish,
  heart: Heart,
};

/**
 * Reusable 4-dot indicator + 56px thumb-friendly numeric keypad.
 * Shared across first-time PIN setup, unlock, forgot-PIN reset, and Change PIN.
 */
export function PinKeypad({
  pinEntry,
  onDigit,
  isMy = true,
  disabled = false,
  errorText = '',
  helperText = '',
}) {
  return (
    <div>
      {/* 4 PIN Dots */}
      <div
        className="mt-5 flex items-center justify-center gap-4"
        aria-live="polite"
        aria-label={
          isMy
            ? `ဂဏန်း ${pinEntry.length} လုံး ထည့်ပြီး`
            : `${pinEntry.length} of 4 digits entered`
        }
      >
        {[0, 1, 2, 3].map((idx) => (
          <span
            key={idx}
            className={`h-4 w-4 rounded-full border-2 transition-all ${
              idx < pinEntry.length
                ? 'scale-110 border-[#7A2E4A] bg-[#7A2E4A]'
                : 'border-[#E4D1C3] bg-[#FFFDF5]'
            }`}
          />
        ))}
      </div>

      {errorText && (
        <p role="alert" className="mt-3 text-xs font-bold leading-relaxed text-[#C94A63]">
          {errorText}
        </p>
      )}

      {!errorText && helperText && (
        <p className="mt-3 text-xs font-medium leading-relaxed text-[#7B5B67]">{helperText}</p>
      )}

      {/* Large 56px (h-14) Thumb-Friendly Numeric Keypad */}
      <div className="mx-auto mt-5 grid max-w-[276px] grid-cols-3 gap-3">
        {KEYPAD.map((key) => {
          if (key === 'clear') {
            return (
              <button
                key={key}
                type="button"
                disabled={disabled}
                onClick={() => onDigit('clear')}
                className="flex h-14 items-center justify-center rounded-2xl bg-[#FFFDF5] text-xs font-bold text-[#7B5B67] ring-1 ring-[#EFE1D6] transition hover:text-[#7A2E4A] active:scale-95 disabled:opacity-45"
              >
                {isMy ? 'ဖျက်' : 'Clear'}
              </button>
            );
          }
          if (key === 'back') {
            return (
              <button
                key={key}
                type="button"
                disabled={disabled}
                aria-label={isMy ? 'နောက်ပြန်ဖျက်' : 'Backspace'}
                onClick={() => onDigit('back')}
                className="flex h-14 items-center justify-center rounded-2xl bg-[#FFFDF5] text-[#7A2E4A] ring-1 ring-[#EFE1D6] transition hover:ring-[#D76B7F] active:scale-95 disabled:opacity-45"
              >
                <Delete className="h-5 w-5" />
              </button>
            );
          }
          return (
            <button
              key={key}
              type="button"
              disabled={disabled}
              onClick={() => onDigit(key)}
              className="flex h-14 items-center justify-center rounded-2xl border border-[#EFE1D6] bg-white text-xl font-extrabold text-[#3B1A26] shadow-sm transition hover:border-[#D76B7F] hover:bg-[#FFF7E6] active:scale-95 disabled:opacity-45"
            >
              {key}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Zero-Typing 2-Picture Secret Recovery Grid.
 *
 * RURAL UX DESIGN:
 * - Avoids Myanmar keyboard typing friction and spelling errors.
 * - Shows numbered 1 & 2 order badges and a live preview strip so she can verify
 *   her exact 2-picture sequence before confirming.
 */
export function PictureKeyGrid({
  selectedIds = [],
  onChange,
  onSubmit,
  submitLabel,
  isMy = true,
  disabled = false,
  errorText = '',
}) {
  const handleToggle = (id) => {
    if (disabled) return;
    if (selectedIds.includes(id)) {
      onChange(selectedIds.filter((item) => item !== id));
      return;
    }
    if (selectedIds.length >= 2) return;
    onChange([...selectedIds, id]);
  };

  const firstSymbol = RECOVERY_SYMBOLS.find((s) => s.id === selectedIds[0]) || null;
  const secondSymbol = RECOVERY_SYMBOLS.find((s) => s.id === selectedIds[1]) || null;

  return (
    <div className="mt-4">
      {/* Live Order Preview Strip (1 → 2) */}
      <div
        className="flex items-center justify-center gap-2 rounded-2xl bg-[#FFFDF5] px-3 py-2.5 ring-1 ring-[#EFE1D6]"
        aria-live="polite"
      >
        <div
          className={`flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-bold ${
            firstSymbol
              ? 'bg-[#7A2E4A] text-white'
              : 'border border-dashed border-[#DFC7BA] text-[#9A7A86]'
          }`}
        >
          <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#E7B14A] text-[10px] font-extrabold text-[#3B1A26]">
            1
          </span>
          <span className="truncate">
            {firstSymbol
              ? isMy
                ? firstSymbol.labelMy
                : firstSymbol.labelEn
              : isMy
                ? 'ပထမပုံ'
                : '1st picture'}
          </span>
        </div>

        <span className="text-xs font-bold text-[#B38F9B]" aria-hidden="true">
          →
        </span>

        <div
          className={`flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-bold ${
            secondSymbol
              ? 'bg-[#7A2E4A] text-white'
              : 'border border-dashed border-[#DFC7BA] text-[#9A7A86]'
          }`}
        >
          <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#E7B14A] text-[10px] font-extrabold text-[#3B1A26]">
            2
          </span>
          <span className="truncate">
            {secondSymbol
              ? isMy
                ? secondSymbol.labelMy
                : secondSymbol.labelEn
              : isMy
                ? 'ဒုတိယပုံ'
                : '2nd picture'}
          </span>
        </div>
      </div>

      {errorText && (
        <p role="alert" className="mt-3 text-xs font-bold leading-relaxed text-[#C94A63]">
          {errorText}
        </p>
      )}

      {/* 3x3 Thumb-Friendly Picture Grid */}
      <div className="mt-4 grid grid-cols-3 gap-2.5">
        {RECOVERY_SYMBOLS.map((item) => {
          const Icon = SYMBOL_ICONS[item.id] || Star;
          const orderIndex = selectedIds.indexOf(item.id);
          const isSelected = orderIndex !== -1;
          const label = isMy ? item.labelMy : item.labelEn;

          return (
            <button
              key={item.id}
              type="button"
              disabled={disabled || (!isSelected && selectedIds.length >= 2)}
              aria-pressed={isSelected}
              onClick={() => handleToggle(item.id)}
              className={`relative flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-2xl border px-2 py-2.5 text-center transition active:scale-95 ${
                isSelected
                  ? 'border-[#7A2E4A] bg-[#7A2E4A] text-white shadow-sm'
                  : 'border-[#EFE1D6] bg-white text-[#521A2F] hover:border-[#D76B7F] hover:bg-[#FFF7E6] disabled:opacity-45'
              }`}
            >
              {isSelected && (
                <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#E7B14A] text-[11px] font-extrabold text-[#3B1A26] shadow-sm">
                  {orderIndex + 1}
                </span>
              )}
              <Icon
                className={`h-6 w-6 ${isSelected ? 'text-[#FFFDF5]' : 'text-[#7A2E4A]'}`}
                aria-hidden="true"
              />
              <span className="text-[11.5px] font-bold leading-tight">{label}</span>
            </button>
          );
        })}
      </div>

      {/* Confirm & Reset Selection Controls */}
      <div className="mt-4 space-y-2">
        <button
          type="button"
          disabled={disabled || selectedIds.length !== 2}
          onClick={onSubmit}
          className="flex h-12 w-full items-center justify-center rounded-full bg-[#D76B7F] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#BE566A] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45"
        >
          {submitLabel}
        </button>

        {selectedIds.length > 0 && !disabled && (
          <button
            type="button"
            onClick={() => onChange([])}
            className="inline-flex items-center justify-center gap-1.5 py-1 text-xs font-semibold text-[#7B5B67] hover:text-[#7A2E4A]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{isMy ? 'ပုံ ပြန်ရွေးမယ်' : 'Clear selection'}</span>
          </button>
        )}
      </div>
    </div>
  );
}
