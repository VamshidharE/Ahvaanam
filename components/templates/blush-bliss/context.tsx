"use client";

import React, { createContext, useContext } from "react";
import type { BlushBlissNormalizedData } from "./types";

export type EditableFieldKind = "short-text" | "long-text" | "date" | "time" | "image" | "video";

export interface SelectedEditablePayload {
  bindingPath: string;
  sectionId: string;
  label: string;
  fieldKind: EditableFieldKind;
  currentValue: string;
  rect: { top: number; left: number; width: number; height: number };
}

interface BlushBlissContextValue {
  data: BlushBlissNormalizedData;
  clientId: string;
  isEditorPreview: boolean;
  selectedBindingPath: string | null;
  onSelectEditable?: (payload: SelectedEditablePayload) => void;
}

const BlushBlissContext = createContext<BlushBlissContextValue | null>(null);

export function BlushBlissProvider({
  value,
  children,
}: {
  value: BlushBlissContextValue;
  children: React.ReactNode;
}) {
  return (
    <BlushBlissContext.Provider value={value}>
      {children}
    </BlushBlissContext.Provider>
  );
}

export function useBlushBliss(): BlushBlissContextValue {
  const ctx = useContext(BlushBlissContext);
  if (!ctx) {
    throw new Error("useBlushBliss must be used within a BlushBlissProvider");
  }
  return ctx;
}
