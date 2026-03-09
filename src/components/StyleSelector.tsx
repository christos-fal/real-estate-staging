"use client";

import { useState, useRef, useEffect } from "react";
import { FurnishingStyle } from "@/types";

interface StyleSelectorProps {
  styles: FurnishingStyle[];
  selectedIds: string[];
  onSelectionChange: (ids: string[]) => void;
  disabled?: boolean;
}

export default function StyleSelector({
  styles,
  selectedIds,
  onSelectionChange,
  disabled = false,
}: StyleSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleStyle = (id: string) => {
    if (selectedIds.includes(id)) {
      onSelectionChange(selectedIds.filter((s) => s !== id));
    } else {
      onSelectionChange([...selectedIds, id]);
    }
  };

  const selectAll = () => onSelectionChange(styles.map((s) => s.id));
  const deselectAll = () => onSelectionChange([]);
  const allSelected = selectedIds.length === styles.length;

  return (
    <div ref={dropdownRef} className="relative z-20">
      <label className="mb-1 block text-sm font-medium text-gray-700">
        Furnishing Styles
      </label>
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className="flex w-full items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 shadow-sm hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span>
          {selectedIds.length === 0
            ? "Select styles..."
            : `${selectedIds.length} style${selectedIds.length > 1 ? "s" : ""} selected`}
        </span>
        <svg
          className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute bottom-full z-30 mb-1 w-full overflow-auto rounded-md border border-gray-200 bg-white shadow-lg">
          <div className="sticky top-0 border-b border-gray-200 bg-gray-50 px-3 py-2">
            <button
              type="button"
              onClick={allSelected ? deselectAll : selectAll}
              className="text-sm font-medium text-blue-600 hover:text-blue-800"
            >
              {allSelected ? "Deselect All" : "Select All"}
            </button>
          </div>
          {styles.map((style) => (
            <div
              key={style.id}
              onClick={() => toggleStyle(style.id)}
              className="flex cursor-pointer items-center gap-3 px-3 py-2 hover:bg-gray-50"
            >
              <input
                type="checkbox"
                checked={selectedIds.includes(style.id)}
                onChange={() => {}}
                className="h-4 w-4 rounded border-gray-300 text-black focus:ring-black"
              />
              <div>
                <span className="text-sm text-gray-900">{style.name}</span>
                <p className="text-xs text-gray-500">{style.description}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedIds.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {selectedIds.map((id) => {
            const style = styles.find((s) => s.id === id);
            if (!style) return null;
            return (
              <div
                key={id}
                className="flex items-center gap-1 rounded-full bg-gray-100 px-2 py-1"
              >
                <span className="text-xs text-gray-700">{style.name}</span>
                <button
                  type="button"
                  onClick={() => toggleStyle(id)}
                  className="ml-0.5 text-gray-400 hover:text-gray-600"
                >
                  <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
