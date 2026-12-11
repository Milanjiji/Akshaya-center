"use client";

import React, { useId, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  Search,
  UploadCloud,
  AlertCircle,
  CheckCircle2,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";

export type FieldStatus = "default" | "focus" | "filled" | "error" | "success" | "disabled";

export interface FormFieldProps {
  id?: string;
  label?: string;
  helperText?: string;
  errorMessage?: string;
  successMessage?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}

export function FormField({
  id,
  label,
  helperText,
  errorMessage,
  successMessage,
  required,
  children,
  className,
}: FormFieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <label
          htmlFor={id}
          className="ds-small font-medium text-text flex items-center gap-1"
        >
          <span>{label}</span>
          {required && (
            <span className="text-error" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {children}
      {errorMessage ? (
        <p className="ds-caption text-error flex items-center gap-1">
          <AlertCircle size={13} aria-hidden="true" />
          <span>{errorMessage}</span>
        </p>
      ) : successMessage ? (
        <p className="ds-caption text-success flex items-center gap-1">
          <CheckCircle2 size={13} aria-hidden="true" />
          <span>{successMessage}</span>
        </p>
      ) : helperText ? (
        <p className="ds-caption text-text-muted">{helperText}</p>
      ) : null}
    </div>
  );
}

function getInputStateClasses(status: FieldStatus = "default") {
  switch (status) {
    case "focus":
      return "border-primary-500 ring-2 ring-primary-500/20 bg-surface";
    case "error":
      return "border-error bg-error-bg/30 focus:border-error focus:ring-error/20";
    case "success":
      return "border-success bg-success-bg/30 focus:border-success focus:ring-success/20";
    case "disabled":
      return "border-border bg-surface-alt text-text-subtle cursor-not-allowed opacity-70";
    case "filled":
      return "border-border-strong bg-surface text-text";
    default:
      return "border-border bg-surface text-text hover:border-border-strong focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20";
  }
}

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  errorMessage?: string;
  successMessage?: string;
  status?: FieldStatus;
  pill?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  function Input(
    {
      id: providedId,
      label,
      helperText,
      errorMessage,
      successMessage,
      status = "default",
      disabled,
      required,
      pill = false,
      className,
      ...props
    },
    ref
  ) {
    const generatedId = useId();
    const id = providedId ?? generatedId;
    const effectiveStatus: FieldStatus = disabled
      ? "disabled"
      : errorMessage
      ? "error"
      : successMessage
      ? "success"
      : status;

    return (
      <FormField
        id={id}
        label={label}
        helperText={helperText}
        errorMessage={errorMessage}
        successMessage={successMessage}
        required={required}
      >
        <input
          ref={ref}
          id={id}
          disabled={disabled || status === "disabled"}
          required={required}
          aria-invalid={effectiveStatus === "error" || undefined}
          className={cn(
            "h-11 w-full border px-4 ds-body placeholder:text-text-subtle outline-none transition-colors duration-[var(--duration-fast)]",
            pill ? "rounded-pill" : "rounded-sm",
            getInputStateClasses(effectiveStatus),
            className
          )}
          {...props}
        />
      </FormField>
    );
  }
);

export interface PhoneInputProps
  extends Omit<InputProps, "type"> {
  countryCode?: string;
}

export function PhoneInput({
  id: providedId,
  label,
  helperText,
  errorMessage,
  successMessage,
  status = "default",
  disabled,
  required,
  countryCode = "+91",
  className,
  ...props
}: PhoneInputProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  const effectiveStatus: FieldStatus = disabled
    ? "disabled"
    : errorMessage
    ? "error"
    : successMessage
    ? "success"
    : status;

  return (
    <FormField
      id={id}
      label={label}
      helperText={helperText}
      errorMessage={errorMessage}
      successMessage={successMessage}
      required={required}
    >
      <div
        className={cn(
          "flex h-11 w-full items-center overflow-hidden rounded-sm border transition-colors duration-[var(--duration-fast)] focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/20",
          getInputStateClasses(effectiveStatus),
          className
        )}
      >
        <span className="flex h-full items-center border-r border-border bg-surface-alt px-3.5 ds-small font-medium text-navy select-none">
          {countryCode}
        </span>
        <input
          id={id}
          type="tel"
          disabled={disabled || status === "disabled"}
          required={required}
          aria-invalid={effectiveStatus === "error" || undefined}
          className="h-full w-full bg-transparent px-3.5 ds-body placeholder:text-text-subtle outline-none"
          {...props}
        />
      </div>
    </FormField>
  );
}

export function PasswordInput({
  id: providedId,
  label,
  helperText,
  errorMessage,
  successMessage,
  status = "default",
  disabled,
  required,
  className,
  ...props
}: Omit<InputProps, "type">) {
  const [visible, setVisible] = useState(false);
  const generatedId = useId();
  const id = providedId ?? generatedId;
  const effectiveStatus: FieldStatus = disabled
    ? "disabled"
    : errorMessage
    ? "error"
    : successMessage
    ? "success"
    : status;

  return (
    <FormField
      id={id}
      label={label}
      helperText={helperText}
      errorMessage={errorMessage}
      successMessage={successMessage}
      required={required}
    >
      <div
        className={cn(
          "flex h-11 w-full items-center rounded-sm border pr-2 transition-colors duration-[var(--duration-fast)] focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/20",
          getInputStateClasses(effectiveStatus),
          className
        )}
      >
        <input
          id={id}
          type={visible ? "text" : "password"}
          disabled={disabled || status === "disabled"}
          required={required}
          aria-invalid={effectiveStatus === "error" || undefined}
          className="h-full w-full bg-transparent px-4 ds-body placeholder:text-text-subtle outline-none"
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          disabled={disabled || status === "disabled"}
          aria-label={visible ? "Hide password" : "Show password"}
          className="inline-flex h-8 w-8 items-center justify-center rounded-sm text-text-muted hover:bg-primary-50 hover:text-navy cursor-pointer disabled:pointer-events-none"
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </FormField>
  );
}

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helperText?: string;
  errorMessage?: string;
  successMessage?: string;
  status?: FieldStatus;
}

export function Textarea({
  id: providedId,
  label,
  helperText,
  errorMessage,
  successMessage,
  status = "default",
  disabled,
  required,
  className,
  rows = 4,
  ...props
}: TextareaProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  const effectiveStatus: FieldStatus = disabled
    ? "disabled"
    : errorMessage
    ? "error"
    : successMessage
    ? "success"
    : status;

  return (
    <FormField
      id={id}
      label={label}
      helperText={helperText}
      errorMessage={errorMessage}
      successMessage={successMessage}
      required={required}
    >
      <textarea
        id={id}
        rows={rows}
        disabled={disabled || status === "disabled"}
        required={required}
        aria-invalid={effectiveStatus === "error" || undefined}
        className={cn(
          "w-full rounded-sm border p-3.5 ds-body placeholder:text-text-subtle outline-none transition-colors duration-[var(--duration-fast)] resize-y",
          getInputStateClasses(effectiveStatus),
          className
        )}
        {...props}
      />
    </FormField>
  );
}

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  helperText?: string;
  errorMessage?: string;
  successMessage?: string;
  status?: FieldStatus;
  options: SelectOption[];
  placeholder?: string;
}

export function Select({
  id: providedId,
  label,
  helperText,
  errorMessage,
  successMessage,
  status = "default",
  disabled,
  required,
  options,
  placeholder,
  className,
  ...props
}: SelectProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  const effectiveStatus: FieldStatus = disabled
    ? "disabled"
    : errorMessage
    ? "error"
    : successMessage
    ? "success"
    : status;

  return (
    <FormField
      id={id}
      label={label}
      helperText={helperText}
      errorMessage={errorMessage}
      successMessage={successMessage}
      required={required}
    >
      <div className="relative">
        <select
          id={id}
          disabled={disabled || status === "disabled"}
          required={required}
          aria-invalid={effectiveStatus === "error" || undefined}
          className={cn(
            "h-11 w-full appearance-none rounded-sm border pl-4 pr-10 ds-body outline-none transition-colors duration-[var(--duration-fast)] cursor-pointer",
            getInputStateClasses(effectiveStatus),
            className
          )}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-text-muted"
        />
      </div>
    </FormField>
  );
}

export interface SearchableSelectProps {
  label?: string;
  helperText?: string;
  errorMessage?: string;
  options: SelectOption[];
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function SearchableSelect({
  label,
  helperText,
  errorMessage,
  options,
  value,
  onChange,
  placeholder = "Select option...",
  disabled = false,
}: SearchableSelectProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [internalValue, setInternalValue] = useState(value ?? "");

  const selectedValue = value !== undefined ? value : internalValue;
  const selectedOption = options.find((o) => o.value === selectedValue);
  const filtered = options.filter((o) =>
    o.label.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelect = (val: string) => {
    setInternalValue(val);
    onChange?.(val);
    setOpen(false);
    setQuery("");
  };

  return (
    <FormField id={id} label={label} helperText={helperText} errorMessage={errorMessage}>
      <div className="relative">
        <button
          id={id}
          type="button"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className={cn(
            "flex h-11 w-full items-center justify-between rounded-sm border px-4 ds-body outline-none transition-colors duration-[var(--duration-fast)] cursor-pointer text-left",
            getInputStateClasses(disabled ? "disabled" : errorMessage ? "error" : open ? "focus" : "default")
          )}
        >
          <span className={selectedOption ? "text-text" : "text-text-subtle"}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <ChevronDown
            size={16}
            aria-hidden="true"
            className={cn(
              "text-text-muted transition-transform duration-[var(--duration-fast)]",
              open && "rotate-180"
            )}
          />
        </button>

        {open && (
          <div className="absolute z-30 mt-1.5 w-full rounded-md border border-border bg-surface p-2 shadow-[var(--shadow-md)]">
            <div className="mb-2 flex items-center gap-2 rounded-sm border border-border bg-surface-alt px-3 py-1.5">
              <Search size={14} className="text-text-muted shrink-0" aria-hidden="true" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search..."
                aria-label="Filter options"
                className="w-full bg-transparent ds-small text-text placeholder:text-text-subtle outline-none"
                autoFocus
              />
            </div>
            <ul role="listbox" className="max-h-48 overflow-y-auto space-y-0.5">
              {filtered.length === 0 ? (
                <li className="px-3 py-2 ds-small text-text-muted">No matches found</li>
              ) : (
                filtered.map((opt) => {
                  const isSelected = opt.value === selectedValue;
                  return (
                    <li key={opt.value}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => handleSelect(opt.value)}
                        className={cn(
                          "flex w-full items-center justify-between rounded-sm px-3 py-2 ds-small text-left cursor-pointer transition-colors",
                          isSelected
                            ? "bg-primary-50 text-primary-700 font-medium"
                            : "text-text hover:bg-surface-alt"
                        )}
                      >
                        <span>{opt.label}</span>
                        {isSelected && <Check size={14} aria-hidden="true" />}
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          </div>
        )}
      </div>
    </FormField>
  );
}

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string;
  description?: string;
}

export function Checkbox({
  id: providedId,
  label,
  description,
  disabled,
  className,
  ...props
}: CheckboxProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  return (
    <label
      htmlFor={id}
      className={cn(
        "flex items-start gap-3 cursor-pointer select-none",
        disabled && "opacity-55 cursor-not-allowed",
        className
      )}
    >
      <input
        id={id}
        type="checkbox"
        disabled={disabled}
        className="mt-1 h-4 w-4 rounded border-border-strong text-primary-500 accent-primary-500 cursor-pointer"
        {...props}
      />
      <span className="flex flex-col">
        <span className="ds-small font-medium text-text">{label}</span>
        {description && (
          <span className="ds-caption text-text-muted">{description}</span>
        )}
      </span>
    </label>
  );
}

export interface RadioProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string;
  description?: string;
}

export function Radio({
  id: providedId,
  label,
  description,
  disabled,
  className,
  ...props
}: RadioProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  return (
    <label
      htmlFor={id}
      className={cn(
        "flex items-start gap-3 cursor-pointer select-none",
        disabled && "opacity-55 cursor-not-allowed",
        className
      )}
    >
      <input
        id={id}
        type="radio"
        disabled={disabled}
        className="mt-1 h-4 w-4 border-border-strong text-primary-500 accent-primary-500 cursor-pointer"
        {...props}
      />
      <span className="flex flex-col">
        <span className="ds-small font-medium text-text">{label}</span>
        {description && (
          <span className="ds-caption text-text-muted">{description}</span>
        )}
      </span>
    </label>
  );
}

export interface ToggleSwitchProps {
  label: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
}

export function ToggleSwitch({
  label,
  checked,
  defaultChecked = false,
  onChange,
  disabled = false,
}: ToggleSwitchProps) {
  const [internal, setInternal] = useState(defaultChecked);
  const isChecked = checked !== undefined ? checked : internal;

  const toggle = () => {
    if (disabled) return;
    const next = !isChecked;
    setInternal(next);
    onChange?.(next);
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isChecked}
      disabled={disabled}
      onClick={toggle}
      className={cn(
        "inline-flex items-center gap-3 cursor-pointer select-none disabled:opacity-50 disabled:cursor-not-allowed"
      )}
    >
      <span
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 items-center rounded-pill transition-colors duration-[var(--duration-fast)]",
          isChecked ? "bg-primary-500" : "bg-border-strong"
        )}
      >
        <span
          className={cn(
            "inline-block h-4 w-4 rounded-pill bg-surface shadow-[var(--shadow-sm)] transition-transform duration-[var(--duration-fast)]",
            isChecked ? "translate-x-6" : "translate-x-1"
          )}
        />
      </span>
      <span className="ds-small font-medium text-text">{label}</span>
    </button>
  );
}

export interface FileUploadProps {
  label?: string;
  helperText?: string;
  accept?: string;
  disabled?: boolean;
  multiple?: boolean;
  onFilesSelected?: (files: File[]) => void;
}

export function FileUpload({
  label,
  helperText = "PDF, JPG or PNG up to 5 MB",
  accept = ".pdf,.jpg,.jpeg,.png",
  disabled = false,
  multiple = false,
  onFilesSelected,
}: FileUploadProps) {
  const id = useId();
  const [fileName, setFileName] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleFiles = (files: FileList | File[] | null) => {
    if (!files || files.length === 0) return;
    const list = Array.from(files);
    if (onFilesSelected) {
      onFilesSelected(multiple ? list : list.slice(0, 1));
      return;
    }
    setFileName(list[0].name);
  };

  return (
    <FormField id={id} label={label} helperText={helperText}>
      <label
        htmlFor={id}
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          if (disabled) return;
          handleFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex flex-col items-center justify-center gap-2 rounded-md border border-dashed p-[var(--space-6)] text-center transition-colors duration-[var(--duration-fast)] cursor-pointer",
          dragActive
            ? "border-primary-500 bg-primary-50"
            : "border-border-strong bg-surface hover:border-primary-400 hover:bg-primary-50/40",
          disabled && "opacity-55 cursor-not-allowed bg-surface-alt"
        )}
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-pill bg-primary-50 text-primary-500">
          <UploadCloud size={20} aria-hidden="true" />
        </div>
        {fileName ? (
          <div className="flex items-center gap-2 ds-small font-medium text-primary-700">
            <span>{fileName}</span>
            <button
              type="button"
              aria-label="Remove file"
              onClick={(e) => {
                e.preventDefault();
                setFileName(null);
              }}
              className="rounded-pill p-0.5 hover:bg-primary-100"
            >
              <X size={14} />
            </button>
          </div>
        ) : (
          <div className="ds-small text-text">
            <span className="font-semibold text-primary-500">Click to upload</span>{" "}
            <span className="text-text-muted">or drag and drop</span>
          </div>
        )}
        <input
          id={id}
          type="file"
          accept={accept}
          disabled={disabled}
          multiple={multiple}
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
          className="sr-only"
        />
      </label>
    </FormField>
  );
}

export interface OtpInputProps {
  label?: string;
  helperText?: string;
  errorMessage?: string;
  length?: number;
  disabled?: boolean;
}

export function OtpInput({
  label,
  helperText,
  errorMessage,
  length = 6,
  disabled = false,
}: OtpInputProps) {
  const [values, setValues] = useState<string[]>(Array(length).fill(""));
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  const handleChange = (index: number, raw: string) => {
    const digit = raw.replace(/\D/g, "").slice(-1);
    const next = [...values];
    next[index] = digit;
    setValues(next);
    if (digit && index < length - 1) {
      refs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !values[index] && index > 0) {
      refs.current[index - 1]?.focus();
    }
  };

  return (
    <FormField label={label} helperText={helperText} errorMessage={errorMessage}>
      <div className="flex items-center gap-2">
        {values.map((val, idx) => (
          <input
            key={idx}
            ref={(el) => {
              refs.current[idx] = el;
            }}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={val}
            disabled={disabled}
            aria-label={`OTP digit ${idx + 1}`}
            onChange={(e) => handleChange(idx, e.target.value)}
            onKeyDown={(e) => handleKeyDown(idx, e)}
            className={cn(
              "h-11 w-10 sm:w-11 rounded-sm border text-center ds-h5 outline-none transition-colors duration-[var(--duration-fast)]",
              getInputStateClasses(
                disabled ? "disabled" : errorMessage ? "error" : "default"
              )
            )}
          />
        ))}
      </div>
    </FormField>
  );
}

export interface SearchBarProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export function SearchBar({
  id: providedId,
  label,
  placeholder = "Search...",
  disabled,
  className,
  ...props
}: SearchBarProps) {
  const generatedId = useId();
  const id = providedId ?? generatedId;

  return (
    <FormField id={id} label={label}>
      <div
        className={cn(
          "flex h-11 w-full items-center gap-2.5 rounded-pill border px-4 transition-colors duration-[var(--duration-fast)] focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/20",
          getInputStateClasses(disabled ? "disabled" : "default"),
          className
        )}
      >
        <Search size={18} className="text-text-muted shrink-0" aria-hidden="true" />
        <input
          id={id}
          type="search"
          disabled={disabled}
          placeholder={placeholder}
          className="h-full w-full bg-transparent ds-body placeholder:text-text-subtle outline-none"
          {...props}
        />
      </div>
    </FormField>
  );
}
