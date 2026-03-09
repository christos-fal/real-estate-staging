"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import FalSpinner from "@/components/FalSpinner";
import { GenerationResult, ResultsGrid, GenerationProgress } from "@/types";

interface ResultsViewerProps {
  results: ResultsGrid;
  roomPreview: string | null;
  onRegenerate: (styleIndex: number, variation: number) => void;
  isRegenerating: { [key: string]: boolean };
  progress: GenerationProgress;
}

export default function ResultsViewer({
  results,
  roomPreview,
  onRegenerate,
  isRegenerating,
  progress,
}: ResultsViewerProps) {
  const [currentStyleIndex, setCurrentStyleIndex] = useState(0);
  const [currentVariation, setCurrentVariation] = useState(0);
  const [showOriginal, setShowOriginal] = useState(false);
  const [magnifier, setMagnifier] = useState({ show: false, x: 0, y: 0, containerWidth: 0, containerHeight: 0 });
  const [loadedImages, setLoadedImages] = useState<Set<string>>(new Set());
  const imageContainerRef = useRef<HTMLDivElement>(null);

  const currentResult = results[currentStyleIndex]?.[currentVariation];
  const totalVariations = results[0]?.length || 0;

  const currentImageUrl = currentResult?.imageUrl || "";
  const isImageLoaded = loadedImages.has(currentImageUrl);

  const handleImageLoad = useCallback(() => {
    if (currentImageUrl) {
      setLoadedImages((prev) => new Set(prev).add(currentImageUrl));
    }
  }, [currentImageUrl]);

  const allResults = results.flat();
  const totalImages = allResults.length;
  const currentFlatIndex = currentStyleIndex * totalVariations + currentVariation;

  const navigateTo = useCallback((flatIndex: number) => {
    const styleIdx = Math.floor(flatIndex / totalVariations);
    const varIdx = flatIndex % totalVariations;
    setCurrentStyleIndex(styleIdx);
    setCurrentVariation(varIdx);
  }, [totalVariations]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (results.length === 0) return;

      switch (e.code) {
        case "ArrowLeft":
          e.preventDefault();
          navigateTo(currentFlatIndex > 0 ? currentFlatIndex - 1 : totalImages - 1);
          break;
        case "ArrowRight":
          e.preventDefault();
          navigateTo(currentFlatIndex < totalImages - 1 ? currentFlatIndex + 1 : 0);
          break;
        case "Space":
          e.preventDefault();
          setShowOriginal(true);
          break;
        case "KeyR":
          if (currentResult?.status === "complete") {
            onRegenerate(currentStyleIndex, currentVariation);
          }
          break;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        setShowOriginal(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [
    results,
    currentStyleIndex,
    currentVariation,
    totalImages,
    currentFlatIndex,
    currentResult,
    onRegenerate,
    navigateTo,
  ]);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!imageContainerRef.current) return;
      const rect = imageContainerRef.current.getBoundingClientRect();
      setMagnifier({
        show: true,
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        containerWidth: rect.width,
        containerHeight: rect.height,
      });
    },
    []
  );

  const handleMouseLeave = useCallback(() => {
    setMagnifier({ show: false, x: 0, y: 0, containerWidth: 0, containerHeight: 0 });
  }, []);

  if (results.length === 0) {
    return (
      <div className="flex min-h-[400px] items-center justify-center rounded-lg border border-gray-200 bg-gray-50">
        <p className="text-sm text-gray-500">
          Upload a room photo and select styles to see staged results
        </p>
      </div>
    );
  }

  const regeneratingKey = `${currentStyleIndex}-${currentVariation}`;
  const isCurrentRegenerating = isRegenerating[regeneratingKey];

  const zoomFactor = 2;
  const lensSize = 150;
  const bgPosX = -(magnifier.x * zoomFactor) + lensSize / 2;
  const bgPosY = -(magnifier.y * zoomFactor) + lensSize / 2;
  const bgWidth = magnifier.containerWidth * zoomFactor;
  const bgHeight = magnifier.containerHeight * zoomFactor;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-gray-900">Staged Results</h2>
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
            {currentFlatIndex + 1}/{totalImages} images
          </span>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-gray-200">
        <div className="flex items-center justify-between bg-gray-100 px-3 py-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-900">
              {showOriginal ? "Original Room" : currentResult?.styleName}
            </span>
            {!showOriginal && (
              <span className="rounded bg-gray-200 px-1.5 py-0.5 text-xs text-gray-600">
                v{currentVariation + 1}
              </span>
            )}
          </div>
          <span className="text-xs text-gray-400">Hold SPACE to compare</span>
        </div>

        <div
          ref={imageContainerRef}
          className="relative bg-white"
          style={{ cursor: isImageLoaded && !showOriginal ? "none" : "default" }}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          {currentResult?.status === "pending" || isCurrentRegenerating ? (
            <div className="flex h-[400px] items-center justify-center">
              <div className="text-center">
                <FalSpinner size="lg" className="mx-auto text-[#7C3AED]" />
                <p className="mt-3 text-sm text-gray-600">
                  {isCurrentRegenerating ? "Regenerating..." : "Staging room..."}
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
              {currentResult?.imageUrl && !isImageLoaded && !showOriginal && (
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-gray-50">
                  <div className="text-center">
                    <FalSpinner size="lg" className="mx-auto text-[#7C3AED]" />
                    <p className="mt-3 text-sm text-gray-600">Loading image...</p>
                  </div>
                </div>
              )}

              <Image
                src={
                  showOriginal && roomPreview
                    ? roomPreview
                    : currentResult?.imageUrl || ""
                }
                alt={
                  showOriginal
                    ? "Original room"
                    : `${currentResult?.styleName} v${currentVariation + 1}`
                }
                width={512}
                height={512}
                className="w-full"
                onLoad={handleImageLoad}
              />

              {magnifier.show && currentResult?.imageUrl && !showOriginal && isImageLoaded && (
                <div
                  className="pointer-events-none absolute overflow-hidden rounded-full border-2 border-black shadow-lg"
                  style={{
                    width: lensSize,
                    height: lensSize,
                    left: magnifier.x - lensSize / 2,
                    top: magnifier.y - lensSize / 2,
                  }}
                >
                  <div
                    className="h-full w-full"
                    style={{
                      backgroundImage: `url(${currentResult.imageUrl})`,
                      backgroundPosition: `${bgPosX}px ${bgPosY}px`,
                      backgroundSize: `${bgWidth}px ${bgHeight}px`,
                      backgroundRepeat: "no-repeat",
                    }}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <button
            onClick={() => onRegenerate(currentStyleIndex, currentVariation)}
            disabled={currentResult?.status !== "complete" || isCurrentRegenerating}
            className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Regenerate (R)
          </button>
        </div>

        <div className="text-xs text-gray-500">
          <span>Use arrow keys to navigate</span>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {results.map((styleResults: GenerationResult[], styleIdx: number) =>
          styleResults.map((result: GenerationResult, varIdx: number) => (
            <button
              key={`${styleIdx}-${varIdx}`}
              onClick={() => {
                setCurrentStyleIndex(styleIdx);
                setCurrentVariation(varIdx);
              }}
              className={`relative h-16 w-16 flex-shrink-0 overflow-hidden rounded border-2 ${
                styleIdx === currentStyleIndex && varIdx === currentVariation
                  ? "border-black"
                  : "border-transparent"
              }`}
            >
              {result.status === "complete" && result.imageUrl ? (
                <Image
                  src={result.imageUrl}
                  alt={`${result.styleName} v${varIdx + 1}`}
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
          ))
        )}
      </div>
    </div>
  );
}
