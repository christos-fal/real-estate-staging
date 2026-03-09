"use client";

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
  const toggleStyle = (id: string) => {
    if (selectedIds.includes(id)) {
      onSelectionChange(selectedIds.filter((s) => s !== id));
    } else {
      onSelectionChange([...selectedIds, id]);
    }
  };

  const selectAll = () => {
    onSelectionChange(styles.map((s) => s.id));
  };

  const deselectAll = () => {
    onSelectionChange([]);
  };

  const allSelected = selectedIds.length === styles.length;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <label className="block text-sm font-medium text-gray-700">
          Furnishing Styles
        </label>
        <button
          type="button"
          onClick={allSelected ? deselectAll : selectAll}
          disabled={disabled}
          className="text-xs font-medium text-blue-600 hover:text-blue-800 disabled:opacity-50"
        >
          {allSelected ? "Deselect All" : "Select All"}
        </button>
      </div>

      <div className="space-y-2">
        {styles.map((style) => {
          const isSelected = selectedIds.includes(style.id);
          return (
            <button
              key={style.id}
              type="button"
              onClick={() => !disabled && toggleStyle(style.id)}
              disabled={disabled}
              className={`flex w-full items-center gap-3 rounded-lg border-2 p-3 text-left transition-all ${
                isSelected
                  ? "border-black bg-gray-50"
                  : "border-gray-200 bg-white hover:border-gray-300"
              } ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
            >
              <div
                className="h-10 w-10 flex-shrink-0 rounded-md border border-gray-200"
                style={{ backgroundColor: style.previewColor }}
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-gray-900">{style.name}</p>
                <p className="truncate text-xs text-gray-500">{style.description}</p>
              </div>
              <div
                className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded border-2 ${
                  isSelected ? "border-black bg-black" : "border-gray-300"
                }`}
              >
                {isSelected && (
                  <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
