"use client";

import { useState } from "react";

type Props = {
  value: string;
  onChange: (v: string) => void;
  label?: string;
  placeholder?: string;
};

export function CustomTextInput({
  value,
  onChange,
  label = "Add your own",
  placeholder = "Or describe in your own words...",
}: Props) {
  const [focused, setFocused] = useState(false);

  return (
    <div className="mt-3">
      <p
        style={{
          fontSize: "12px",
          color: "#6B6B6B",
          marginBottom: "6px",
          fontWeight: 500,
        }}
      >
        {label}
      </p>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        rows={2}
        style={{
          width: "100%",
          fontSize: "13px",
          color: "#1C1C1E",
          background: "white",
          border: focused
            ? "1px solid #534AB7"
            : "1px dashed rgba(83,74,183,0.3)",
          borderRadius: "10px",
          padding: "10px 14px",
          outline: "none",
          resize: "vertical",
          lineHeight: "1.5",
          transition: "border 0.15s ease",
          minHeight: "60px",
          boxSizing: "border-box",
        }}
      />
    </div>
  );
}
