"use client";

import { useCallback } from "react";

interface RoomUploadProps {
  onFileSelected: (file: File, previewUrl: string) => void;
  disabled?: boolean;
}

export default function RoomUpload({
  onFileSelected,
  disabled = false,
}: RoomUploadProps) {
  const processFile = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        onFileSelected(file, reader.result as string);
      };
      reader.readAsDataURL(file);
    },
    [onFileSelected]
  );

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) processFile(file);
    },
    [processFile]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      const file = e.dataTransfer.files?.[0];
      if (file && file.type.startsWith("image/")) processFile(file);
    },
    [processFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  }, []);

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      className={`relative flex min-h-[80px] cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 transition-colors hover:border-gray-400 ${
        disabled ? "pointer-events-none opacity-50" : ""
      }`}
    >
      <input
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        disabled={disabled}
        className="absolute inset-0 cursor-pointer opacity-0"
      />
      <div className="text-center py-4">
        <svg
          className="mx-auto h-8 w-8 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 4v16m8-8H4"
          />
        </svg>
        <p className="mt-1 text-xs text-gray-500">
          Upload your own room photo
        </p>
      </div>
    </div>
  );
}
