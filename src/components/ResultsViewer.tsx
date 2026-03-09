"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import FalSpinner from "@/components/FalSpinner";
import {
  GenerationResult,
  GenerationProgress,
  RoomImage,
  ROOM_TYPE_LABELS,
} from "@/types";

interface ResultsViewerProps {
  results: GenerationResult[];
  rooms: RoomImage[];
  onRegenerate: (resultIndex: number) => void;
  isRegenerating: { [key: number]: boolean };
  progress: GenerationProgress;
}

export default function ResultsViewer({
  results,
  rooms,
  onRegenerate,
  isRegenerating,
  progress,
}: ResultsViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showOriginal, setShowOriginal] = useState(false);
  const [loadedImages, setLoadedImages] = useState<Set<string>>(new Set());

  const currentResult = results[currentIndex];
  const currentRoom = rooms.find((r) => r.id === currentResult?.roomImageId);
  const currentImageUrl = currentResult?.imageUrl || "";
  const isImageLoaded = loadedImages.has(currentImageUrl);

  const handleImageLoad = useCallback(() => {
    if (currentImageUrl) {
      setLoadedImages((prev) => new Set(prev).add(currentImageUrl));
    }
  }, [currentImageUrl]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (results.length === 0) return;

      switch (e.code) {
        case "ArrowLeft":
          e.preventDefault();
          setCurrentIndex((prev) =>
            prev > 0 ? prev - 1 : results.length - 1
          );
          break;
        case "ArrowRight":
          e.preventDefault();
          setCurrentIndex((prev) =>
            prev < results.length - 1 ? prev + 1 : 0
          );
          break;
        case "Space":
          e.preventDefault();
          setShowOriginal(true);
          break;
        case "KeyR":
          if (currentResult?.status === "complete") {
            onRegenerate(currentIndex);
          }
          break;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") setShowOriginal(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [results, currentIndex, currentResult, onRegenerate]);

  if (results.length === 0) {
    return (
      <div className="flex min-h-[400px] items-center justify-center rounded-lg border border-gray-200 bg-gray-50">
        <p className="text-sm text-gray-500">
          Select rooms and styles, then click generate to see staged results
        </p>
      </div>
    );
  }

  const isCurrentRegenerating = isRegenerating[currentIndex];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-gray-900">
            Staged Results
          </h2>
          {progress.isGenerating && (
            <div className="flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1">
              <FalSpinner size="sm" className="text-gray-700" />
              <span className="text-xs font-medium text-blue-700">
                {progress.completedCount}/{progress.totalTasks} complete
              </span>
            </div>
          )}
        </div>
        <div className="text-xs text-gray-500">
          <span className="rounded bg-gray-100 px-2 py-1">
            {currentIndex + 1}/{results.length} images
          </span>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200">
        <div className="flex items-center justify-between bg-gray-100 px-3 py-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-900">
              {showOriginal
                ? "Original Room"
                : `${currentResult?.styleName} — ${
                    currentRoom
                      ? ROOM_TYPE_LABELS[currentRoom.roomType]
                      : ""
                  }`}
            </span>
          </div>
          <span className="text-xs text-gray-400">
            Hold SPACE to compare
          </span>
        </div>

        <div className="relative bg-white">
          {currentResult?.status === "pending" || isCurrentRegenerating ? (
            <div className="flex h-[400px] items-center justify-center">
              <div className="text-center">
                <FalSpinner
                  size="lg"
                  className="mx-auto text-[#7C3AED]"
                />
                <p className="mt-3 text-sm text-gray-600">
                  {isCurrentRegenerating
                    ? "Regenerating..."
                    : "Staging room..."}
                </p>
              </div>
            </div>
          ) : currentResult?.status === "error" ? (
            <div className="flex h-[400px] items-center justify-center">
              <div className="text-center text-red-600">
                <p className="text-sm">Error staging room</p>
                <p className="text-xs">{currentResult.error}</p>
              </div>
            </div>
          ) : (
            <div className="relative">
              {currentResult?.imageUrl &&
                !isImageLoaded &&
                !showOriginal && (
                  <div className="absolute inset-0 z-10 flex items-center justify-center bg-gray-50">
                    <div className="text-center">
                      <FalSpinner
                        size="lg"
                        className="mx-auto text-[#7C3AED]"
                      />
                      <p className="mt-3 text-sm text-gray-600">
                        Loading image...
                      </p>
                    </div>
                  </div>
                )}

              <Image
                src={
                  showOriginal && currentRoom
                    ? (currentRoom.publicPath || currentRoom.previewUrl)
                    : currentResult?.imageUrl || ""
                }
                alt={
                  showOriginal
                    ? "Original room"
                    : `${currentResult?.styleName}`
                }
                width={512}
                height={512}
                className="w-full"
                onLoad={handleImageLoad}
              />

            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <button
          onClick={() => onRegenerate(currentIndex)}
          disabled={
            currentResult?.status !== "complete" || isCurrentRegenerating
          }
          className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Regenerate (R)
        </button>

        <div className="text-xs text-gray-500">
          <span>Use arrow keys to navigate</span>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {results.map((result, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`relative h-16 w-16 flex-shrink-0 overflow-hidden rounded border-2 ${
              idx === currentIndex
                ? "border-black"
                : "border-transparent"
            }`}
          >
            {result.status === "complete" && result.imageUrl ? (
              <Image
                src={result.imageUrl}
                alt={result.styleName}
                fill
                sizes="64px"
                className="object-cover"
              />
            ) : result.status === "pending" ? (
              <div className="flex h-full w-full items-center justify-center bg-gray-100">
                <FalSpinner size="sm" className="text-gray-700" />
              </div>
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-red-50">
                <span className="text-xs text-red-500">!</span>
              </div>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
