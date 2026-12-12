import React from "react";
import { cn } from "@/lib/utils";

// A drop-down built on the platform's own <select>. On a phone that opens the
// system picker (the wheel on iOS, the sheet on Android) and on a desktop the
// native menu, so every list is a control the operating system draws rather
// than one the page imitates. That is what store review and screen readers
// expect, and it keeps the platform's own selection and gesture behaviour.
//
// options: [{ value, label }] — label may be plain text or a small node.
// groups:  [{ label, options }] — the same list split into titled sections.
const labelText = (node) => {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(labelText).join(" ").trim();
  if (React.isValidElement(node)) return labelText(node.props?.children);
  return "";
};

export default function ResponsiveSelect({
  value,
  onValueChange,
  options = [],
  groups = [],
  placeholder,
  ariaLabel,
  title,
  className,
  disabled = false,
  id,
}) {
  const sections = groups.length
    ? groups.filter((group) => group.options?.length)
    : [{ label: null, options }];

  return (
    <select
      id={id}
      value={value ?? ""}
      onChange={(event) => onValueChange?.(event.target.value)}
      disabled={disabled}
      aria-label={ariaLabel || title || placeholder}
      className={cn(
        "min-h-[2.75rem] w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm",
        className
      )}
    >
      {placeholder && <option value="">{placeholder}</option>}
      {sections.map((section, index) =>
        section.label ? (
          <optgroup key={section.label ?? index} label={section.label}>
            {section.options.map((option) => (
              <option key={option.value} value={option.value} disabled={option.disabled}>
                {labelText(option.label)}
              </option>
            ))}
          </optgroup>
        ) : (
          section.options.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {labelText(option.label)}
            </option>
          ))
        )
      )}
    </select>
  );
}