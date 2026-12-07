"use client";

import React from "react";
import { useBlushBliss, type EditableFieldKind } from "./context";

interface EditableSlotProps {
  bindingPath: string;
  sectionId: string;
  label: string;
  fieldKind?: EditableFieldKind;
  currentValue: string;
  as?: "span" | "div";
  className?: string;
  children: React.ReactNode;
}

/**
 * Wraps an editable element ONLY when rendered inside the editor preview iframe.
 * On published/public guest invitations, renders children untouched with zero DOM overhead.
 * Clicking an element in preview selects and locates its control directly in the editor sidebar
 * without opening any inline textbox overlay.
 */
export function EditableSlot({
  bindingPath,
  sectionId,
  label,
  fieldKind = "short-text",
  currentValue,
  as = "span",
  className = "",
  children,
}: EditableSlotProps) {
  const { isEditorPreview, selectedBindingPath, onSelectEditable } = useBlushBliss();

  if (!isEditorPreview) {
    return <>{children}</>;
  }

  const isSelected = selectedBindingPath === bindingPath;
  const Tag = as;

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const targetEl = e.currentTarget as HTMLElement;
    const rect = targetEl.getBoundingClientRect();
    onSelectEditable?.({
      bindingPath,
      sectionId,
      label,
      fieldKind,
      currentValue,
      rect: {
        top: rect.top,
        left: rect.left,
        width: rect.width,
        height: rect.height,
      },
    });
  };

  return (
    <Tag
      data-editable="true"
      data-binding-path={bindingPath}
      data-editable-selected={isSelected ? "true" : undefined}
      title={`Click to locate in editor: ${label}`}
      onClick={handleClick}
      className={`${as === "span" ? "inline-block" : "block"} ${className}`}
    >
      {children}
    </Tag>
  );
}
