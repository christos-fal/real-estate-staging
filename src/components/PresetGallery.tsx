"use client";

import Image from "next/image";
import { RoomImage, ROOM_TYPE_LABELS } from "@/types";

interface PresetGalleryProps {
  presets: RoomImage[];
  selectedIds: Set<string>;
  onTogglePreset: (preset: RoomImage) => void;
  disabled?: boolean;
}

export default function PresetGallery({
  presets,
  selectedIds,
  onTogglePreset,
  disabled = false,
}: PresetGalleryProps) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-gray-700">
        Sample Rooms
      </label>
      <div className="grid grid-cols-3 gap-2">
        {presets.map((preset) => {
          const isSelected = selectedIds.has(preset.id);
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => !disabled && onTogglePreset(preset)}
              disabled={disabled}
              className={`group relative aspect-square overflow-hidden rounded-lg border-2 transition-all ${
                isSelected
                  ? "border-black ring-1 ring-black"
                  : "border-gray-200 hover:border-gray-400"
              } ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
            >
              <Image
                src={preset.previewUrl}
                alt={ROOM_TYPE_LABELS[preset.roomType]}
                fill
                sizes="120px"
                className="object-cover"
                unoptimized
              />
              {isSelected && (
                <div className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black">
                  <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-1.5 pb-1.5 pt-4">
                <span className="text-[10px] font-medium text-white">
                  {ROOM_TYPE_LABELS[preset.roomType]}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
