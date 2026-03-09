"use client";

import { useState, useCallback } from "react";
import pMap from "p-map";
import Image from "next/image";
import RoomUpload from "@/components/RoomUpload";
import StyleSelector from "@/components/StyleSelector";
import ResultsViewer from "@/components/ResultsViewer";
import FalSpinner from "@/components/FalSpinner";
import { FURNISHING_STYLES } from "@/lib/styles";
import {
  CONCURRENCY_LIMIT,
  VARIATIONS_PER_STYLE,
  STAGING_SYSTEM_PROMPT,
} from "@/lib/constants";
import {
  GenerationResult,
  ResultsGrid,
  FurnishingStyle,
  GenerationProgress,
  ImageDimensions,
} from "@/types";

export default function Home() {
  const [roomFile, setRoomFile] = useState<File | null>(null);
  const [roomPreview, setRoomPreview] = useState<string | null>(null);
  const [roomDimensions, setRoomDimensions] = useState<ImageDimensions | null>(null);
  const [uploadedRoomUrl, setUploadedRoomUrl] = useState<string | null>(null);

  const [selectedStyleIds, setSelectedStyleIds] = useState<string[]>([]);

  const [progress, setProgress] = useState<GenerationProgress>({
    isGenerating: false,
    completedCount: 0,
    totalTasks: 0,
  });
  const [results, setResults] = useState<ResultsGrid>([]);
  const [isRegenerating, setIsRegenerating] = useState<{ [key: string]: boolean }>({});
  const [error, setError] = useState<string | null>(null);

  const handleRoomChange = useCallback((file: File, preview: string, dimensions: ImageDimensions) => {
    setRoomFile(file);
    setRoomPreview(preview);
    setRoomDimensions(dimensions);
    setUploadedRoomUrl(null);
    setResults([]);
    setError(null);
  }, []);

  const generateForStyle = async (
    roomUrl: string,
    style: FurnishingStyle,
    variation: number
  ): Promise<GenerationResult> => {
    const id = `${style.id}-${variation}`;
    try {
      const input: Record<string, unknown> = {
        image_urls: [roomUrl],
        prompt: `${STAGING_SYSTEM_PROMPT} ${style.prompt}`,
        num_images: 1,
        output_format: "png",
        resolution: "2K",
      };

      const response = await fetch("/api/fal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "fal-ai/nano-banana-pro/edit",
          input,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Generation failed");
      }

      const result = await response.json();
      const imageUrl =
        result.data?.images?.[0]?.url || result.images?.[0]?.url;

      return {
        id,
        styleId: style.id,
        styleName: style.name,
        variation,
        imageUrl,
        status: "complete",
      };
    } catch (err) {
      return {
        id,
        styleId: style.id,
        styleName: style.name,
        variation,
        imageUrl: null,
        status: "error",
        error: err instanceof Error ? err.message : "Unknown error",
      };
    }
  };

  const handleGenerate = async () => {
    if (!roomFile || !roomPreview || selectedStyleIds.length === 0) return;

    const selectedStyles = FURNISHING_STYLES.filter((s) =>
      selectedStyleIds.includes(s.id)
    );

    const totalTasks = selectedStyles.length * VARIATIONS_PER_STYLE;

    setProgress({
      isGenerating: true,
      completedCount: 0,
      totalTasks,
    });
    setError(null);

    let roomUrl: string;
    try {
      const formData = new FormData();
      formData.append("file", roomFile);
      const uploadResponse = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      if (!uploadResponse.ok) {
        throw new Error("Failed to upload room image");
      }
      const { url } = await uploadResponse.json();
      roomUrl = url;
      setUploadedRoomUrl(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload room image");
      setProgress((prev) => ({ ...prev, isGenerating: false }));
      return;
    }

    const initialResults: ResultsGrid = selectedStyles.map((style) =>
      Array(VARIATIONS_PER_STYLE)
        .fill(null)
        .map((_, i) => ({
          id: `${style.id}-${i + 1}`,
          styleId: style.id,
          styleName: style.name,
          variation: i + 1,
          imageUrl: null,
          status: "pending" as const,
        }))
    );
    setResults(initialResults);

    const tasks: { style: FurnishingStyle; variation: number; styleIndex: number }[] = [];
    selectedStyles.forEach((style, styleIndex) => {
      for (let v = 1; v <= VARIATIONS_PER_STYLE; v++) {
        tasks.push({ style, variation: v, styleIndex });
      }
    });

    await pMap(
      tasks,
      async (task) => {
        const result = await generateForStyle(
          roomUrl,
          task.style,
          task.variation
        );

        setResults((prev) => {
          const newResults = [...prev];
          newResults[task.styleIndex] = [...newResults[task.styleIndex]];
          newResults[task.styleIndex][task.variation - 1] = result;
          return newResults;
        });

        setProgress((prev) => ({
          ...prev,
          completedCount: prev.completedCount + 1,
        }));
      },
      { concurrency: CONCURRENCY_LIMIT }
    );

    setProgress((prev) => ({
      ...prev,
      isGenerating: false,
    }));
  };

  const handleRegenerate = async (styleIndex: number, variation: number) => {
    if (!uploadedRoomUrl) return;

    const key = `${styleIndex}-${variation}`;
    setIsRegenerating((prev) => ({ ...prev, [key]: true }));

    const style = FURNISHING_STYLES.find(
      (s) => s.id === results[styleIndex][variation].styleId
    );
    if (!style) return;

    const result = await generateForStyle(
      uploadedRoomUrl,
      style,
      variation + 1
    );

    setResults((prev) => {
      const newResults = [...prev];
      newResults[styleIndex] = [...newResults[styleIndex]];
      newResults[styleIndex][variation] = result;
      return newResults;
    });

    setIsRegenerating((prev) => ({ ...prev, [key]: false }));
  };

  const canGenerate =
    roomFile && selectedStyleIds.length > 0 && !progress.isGenerating;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="border-b border-gray-200 bg-white px-8 py-5">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-bold text-gray-900">Real Estate Staging</h1>
            </div>
            <span className="text-2xl font-light text-gray-300">|</span>
            <Image
              src="/fal-logo.svg"
              alt="fal"
              width={140}
              height={56}
              className="h-14 w-auto"
              priority
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-8 py-8 pb-24">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Left Column - Upload & Settings */}
          <div className="space-y-6">
            <RoomUpload
              roomPreview={roomPreview}
              onRoomChange={handleRoomChange}
              disabled={progress.isGenerating}
            />

            {roomDimensions && (
              <p className="text-xs text-gray-500">
                Image size: {roomDimensions.width} x {roomDimensions.height}px
              </p>
            )}

            <StyleSelector
              styles={FURNISHING_STYLES}
              selectedIds={selectedStyleIds}
              onSelectionChange={setSelectedStyleIds}
              disabled={progress.isGenerating}
            />

            <button
              onClick={handleGenerate}
              disabled={!canGenerate}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-black px-4 py-3 text-sm font-semibold text-white transition-all hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              {progress.isGenerating ? (
                <>
                  <FalSpinner size="sm" className="text-white" />
                  <span>Staging... {progress.completedCount}/{progress.totalTasks}</span>
                </>
              ) : (
                `Stage ${selectedStyleIds.length * VARIATIONS_PER_STYLE} Variations`
              )}
            </button>

            {error && (
              <div className="rounded-md bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            )}

            {results.length > 0 && (
              <div className="rounded-lg border border-gray-200 bg-white p-4">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Keyboard Shortcuts
                </p>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Navigate images</span>
                    <div className="flex gap-1">
                      <kbd className="rounded bg-gray-100 px-2 py-1 text-xs font-mono text-gray-700">&#8592;</kbd>
                      <kbd className="rounded bg-gray-100 px-2 py-1 text-xs font-mono text-gray-700">&#8594;</kbd>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Compare with original</span>
                    <kbd className="rounded bg-gray-100 px-2 py-1 text-xs font-mono text-gray-700">SPACE</kbd>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Regenerate</span>
                    <kbd className="rounded bg-gray-100 px-2 py-1 text-xs font-mono text-gray-700">R</kbd>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Results */}
          <div className="lg:col-span-2">
            <ResultsViewer
              results={results}
              roomPreview={roomPreview}
              onRegenerate={handleRegenerate}
              isRegenerating={isRegenerating}
              progress={progress}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="fixed bottom-0 left-0 right-0 border-t border-gray-200 bg-white py-3">
        <p className="text-center text-sm text-gray-400">
          Powered by fal.ai
        </p>
      </footer>
    </div>
  );
}
