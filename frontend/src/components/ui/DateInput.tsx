import { useEffect, useId, useRef, useState } from "react";
import { CalendarDays } from "lucide-react";
import { isoToDisplayDate, maskDisplayDateInput, parseDisplayDateToIso } from "@/utils/date";

export interface DateInputProps {
    label?: string;
    name?: string;
    value?: string;
    defaultValue?: string;
    onChange?: (isoValue: string) => void;
    error?: string;
    helperText?: string;
    invalidMessage?: string;
    min?: string;
    max?: string;
    placeholder?: string;
    required?: boolean;
    disabled?: boolean;
    readOnly?: boolean;
    id?: string;
    className?: string;
    "aria-label"?: string;
}

const DEFAULT_INVALID_MESSAGE = "Please enter a valid date (dd/mm/yyyy).";

export function DateInput({
    label,
    name,
    value,
    defaultValue,
    onChange,
    error,
    helperText,
    invalidMessage = DEFAULT_INVALID_MESSAGE,
    min,
    max,
    placeholder = "dd/mm/yyyy",
    required,
    disabled,
    readOnly,
    id,
    className = "",
    "aria-label": ariaLabel,
}: DateInputProps) {
    const generatedId = useId();
    const inputId = id || generatedId;
    const errorId = `${inputId}-error`;
    const helperId = `${inputId}-helper`;

    const textInputRef = useRef<HTMLInputElement>(null);
    const pickerRef = useRef<HTMLInputElement>(null);

    const isControlled = value !== undefined;
    const [internalIso, setInternalIso] = useState(defaultValue ?? "");
    const currentIso = isControlled ? value : internalIso;

    const [lastSyncedIso, setLastSyncedIso] = useState(currentIso);
    const [draft, setDraft] = useState<string | null>(null);
    const [blurredInvalid, setBlurredInvalid] = useState(false);

    // Sync when controlled value changes externally (e.g., quick presets, swap, reset)
    if (isControlled && value !== lastSyncedIso) {
        setLastSyncedIso(value);
        setDraft(null);
        setBlurredInvalid(false);
    }

    const displayValue = draft ?? isoToDisplayDate(currentIso);
    const hasInvalidText = displayValue.length > 0 && parseDisplayDateToIso(displayValue) === null;
    const activeError = error || (blurredInvalid && hasInvalidText ? invalidMessage : undefined);

    useEffect(() => {
        if (!textInputRef.current) return;
        textInputRef.current.setCustomValidity(hasInvalidText ? invalidMessage : "");
    }, [hasInvalidText, invalidMessage]);

    function emitIso(nextIso: string) {
        setLastSyncedIso(nextIso);
        if (!isControlled) {
            setInternalIso(nextIso);
        }
        if (nextIso !== currentIso) {
            onChange?.(nextIso);
        }
    }

    function handleTextChange(raw: string) {
        const masked = maskDisplayDateInput(raw, displayValue);
        setBlurredInvalid(false);

        if (masked === "") {
            setDraft(null);
            emitIso("");
            return;
        }

        const parsedIso = parseDisplayDateToIso(masked);
        if (parsedIso) {
            setDraft(null);
            emitIso(parsedIso);
            return;
        }

        setDraft(masked);
        emitIso("");
    }

    function handleTextBlur() {
        if (hasInvalidText) {
            setBlurredInvalid(true);
        } else {
            setBlurredInvalid(false);
        }
    }

    function handlePickerChange(nextIso: string) {
        setDraft(null);
        setBlurredInvalid(false);
        emitIso(nextIso);
    }

    function openPicker() {
        if (disabled || readOnly) return;
        const picker = pickerRef.current;
        if (!picker) return;
        try {
            if (typeof picker.showPicker === "function") {
                picker.showPicker();
                return;
            }
        } catch {
            // Fallback below for browsers that disallow showPicker
        }
        picker.focus();
        picker.click();
    }

    return (
        <div className="w-full">
            {label && (
                <label
                    htmlFor={inputId}
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                >
                    {label}
                </label>
            )}
            <div className="relative flex items-center">
                <input
                    ref={textInputRef}
                    id={inputId}
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={10}
                    placeholder={placeholder}
                    value={displayValue}
                    required={required}
                    disabled={disabled}
                    readOnly={readOnly}
                    aria-label={ariaLabel}
                    aria-invalid={!!activeError}
                    aria-describedby={activeError ? errorId : helperText ? helperId : undefined}
                    onChange={(event) => handleTextChange(event.target.value)}
                    onBlur={handleTextBlur}
                    className={`w-full min-h-11 rounded-lg border py-2 pl-3.5 pr-11 text-sm text-slate-900 bg-white placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-900 focus-visible:border-transparent transition-colors motion-reduce:transition-none disabled:bg-slate-50 disabled:text-slate-500 ${
                        activeError
                            ? "border-red-500 focus-visible:ring-red-600"
                            : "border-slate-300 hover:border-slate-400"
                    } ${className}`}
                />
                {name && <input type="hidden" name={name} value={currentIso} />}
                <input
                    ref={pickerRef}
                    type="date"
                    tabIndex={-1}
                    aria-hidden="true"
                    value={currentIso}
                    min={min}
                    max={max}
                    disabled={disabled || readOnly}
                    onChange={(event) => handlePickerChange(event.target.value)}
                    className="pointer-events-none absolute right-2 top-full h-0 w-0 opacity-0"
                />
                <button
                    type="button"
                    tabIndex={-1}
                    disabled={disabled || readOnly}
                    onClick={openPicker}
                    aria-label={label ? `${label} calendar` : "Open calendar"}
                    className="absolute right-1.5 flex h-8 w-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-700 disabled:pointer-events-none disabled:opacity-50"
                >
                    <CalendarDays size={16} aria-hidden="true" />
                </button>
            </div>
            {activeError ? (
                <p id={errorId} className="mt-1.5 text-xs font-medium text-red-600" role="alert">
                    {activeError}
                </p>
            ) : helperText ? (
                <p id={helperId} className="mt-1.5 text-xs text-slate-500">
                    {helperText}
                </p>
            ) : null}
        </div>
    );
}
