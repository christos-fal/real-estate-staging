"use client";

import { useState, useCallback } from "react";
import pMap from "p-map";
import PresetGallery from "@/components/PresetGallery";
import RoomUpload from "@/components/RoomUpload";
import SelectedRooms from "@/components/SelectedRooms";
import StyleSelector from "@/components/StyleSelector";
import ResultsViewer from "@/components/ResultsViewer";
import FalSpinner from "@/components/FalSpinner";
import { PRESET_IMAGES } from "@/lib/presets";
import { FURNISHING_STYLES, getStylePromptForRoom } from "@/lib/styles";
import { CONCURRENCY_LIMIT, STAGING_SYSTEM_PROMPT } from "@/lib/constants";
import {
  GenerationResult,
  RoomImage,
  RoomType,
  FurnishingStyle,
  GenerationProgress,
} from "@/types";

export default function Home() {
  const [rooms, setRooms] = useState<RoomImage[]>([]);
  const [selectedStyleIds, setSelectedStyleIds] = useState<string[]>([]);

  const [progress, setProgress] = useState<GenerationProgress>({
    isGenerating: false,
    completedCount: 0,
    totalTasks: 0,
  });
  const [results, setResults] = useState<GenerationResult[]>([]);
  const [isRegenerating, setIsRegenerating] = useState<{
    [key: number]: boolean;
  }>({});
  const [error, setError] = useState<string | null>(null);

  // Track which room URLs have been uploaded to fal storage
  const [uploadedUrls, setUploadedUrls] = useState<Record<string, string>>({});

  const selectedPresetIds = new Set(
    rooms.filter((r) => r.isPreset).map((r) => r.id)
  );

  const handleTogglePreset = useCallback((preset: RoomImage) => {
    setRooms((prev) => {
      const exists = prev.find((r) => r.id === preset.id);
      if (exists) {
        return prev.filter((r) => r.id !== preset.id);
      }
      return [...prev, { ...preset }];
    });
  }, []);

  const handleFileSelected = useCallback(
    (file: File, previewUrl: string) => {
      const newRoom: RoomImage = {
        id: `upload-${Date.now()}`,
        previewUrl,
        file,
        roomType: "living-room",
        isPreset: false,
      };
      setRooms((prev) => [...prev, newRoom]);
    },
    []
  );

  const handleRoomTypeChange = useCallback(
    (roomId: string, roomType: RoomType) => {
      setRooms((prev) =>
        prev.map((r) => (r.id === roomId ? { ...r, roomType } : r))
      );
    },
    []
  );

  const handleRemoveRoom = useCallback((roomId: string) => {
    setRooms((prev) => prev.filter((r) => r.id !== roomId));
  }, []);

  const uploadRoom = async (room: RoomImage): Promise<string> => {
    // Already uploaded
    if (uploadedUrls[room.id]) return uploadedUrls[room.id];

    // Preset images use their public path directly (API route converts to base64)
    if (room.isPreset && room.publicPath) {
      return room.publicPath;
    }

    // Upload user file to fal storage
    if (!room.file) throw new Error("No file to upload");
    const formData = new FormData();
    formData.append("file", room.file);
    const response = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });
    if (!response.ok) throw new Error("Failed to upload image");
    const { url } = await response.json();
    setUploadedUrls((prev) => ({ ...prev, [room.id]: url }));
    return url;
  };

  const generateForRoomAndStyle = async (
    roomUrl: string,
    room: RoomImage,
    style: FurnishingStyle
  ): Promise<GenerationResult> => {
    const id = `${room.id}-${style.id}`;
    try {
      const stylePrompt = getStylePromptForRoom(style.id, room.roomType);
      const input: Record<string, unknown> = {
        image_urls: [roomUrl],
        prompt: `${STAGING_SYSTEM_PROMPT} ${stylePrompt}`,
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
        roomImageId: room.id,
        styleId: style.id,
        styleName: style.name,
        roomType: room.roomType,
        imageUrl,
        status: "complete",
      };
    } catch (err) {
      return {
        id,
        roomImageId: room.id,
        styleId: style.id,
        styleName: style.name,
        roomType: room.roomType,
        imageUrl: null,
        status: "error",
        error: err instanceof Error ? err.message : "Unknown error",
      };
    }
  };

  const handleGenerate = async () => {
    if (rooms.length === 0 || selectedStyleIds.length === 0) return;

    const selectedStyles = FURNISHING_STYLES.filter((s) =>
      selectedStyleIds.includes(s.id)
    );
    const totalTasks = rooms.length * selectedStyles.length;

    setProgress({ isGenerating: true, completedCount: 0, totalTasks });
    setError(null);

    // Upload all room images first
    const roomUrls: Record<string, string> = {};
    try {
      for (const room of rooms) {
        roomUrls[room.id] = await uploadRoom(room);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to upload images"
      );
      setProgress((prev) => ({ ...prev, isGenerating: false }));
      return;
    }

    // Initialize results as flat list
    const initialResults: GenerationResult[] = [];
    rooms.forEach((room) => {
      selectedStyles.forEach((style) => {
        initialResults.push({
          id: `${room.id}-${style.id}`,
          roomImageId: room.id,
          styleId: style.id,
          styleName: style.name,
          roomType: room.roomType,
          imageUrl: null,
          status: "pending",
        });
      });
    });
    setResults(initialResults);

    // Build task list
    const tasks: { room: RoomImage; style: FurnishingStyle; index: number }[] =
      [];
    let idx = 0;
    rooms.forEach((room) => {
      selectedStyles.forEach((style) => {
        tasks.push({ room, style, index: idx });
        idx++;
      });
    });

    await pMap(
      tasks,
      async (task) => {
        const result = await generateForRoomAndStyle(
          roomUrls[task.room.id],
          task.room,
          task.style
        );

        setResults((prev) => {
          const next = [...prev];
          next[task.index] = result;
          return next;
        });

        setProgress((prev) => ({
          ...prev,
          completedCount: prev.completedCount + 1,
        }));
      },
      { concurrency: CONCURRENCY_LIMIT }
    );

    setProgress((prev) => ({ ...prev, isGenerating: false }));
  };

  const handleRegenerate = async (resultIndex: number) => {
    const result = results[resultIndex];
    if (!result) return;

    setIsRegenerating((prev) => ({ ...prev, [resultIndex]: true }));

    const room = rooms.find((r) => r.id === result.roomImageId);
    const style = FURNISHING_STYLES.find((s) => s.id === result.styleId);
    if (!room || !style) return;

    const roomUrl = await uploadRoom(room);
    const newResult = await generateForRoomAndStyle(roomUrl, room, style);

    setResults((prev) => {
      const next = [...prev];
      next[resultIndex] = newResult;
      return next;
    });

    setIsRegenerating((prev) => ({ ...prev, [resultIndex]: false }));
  };

  const canGenerate =
    rooms.length > 0 &&
    selectedStyleIds.length > 0 &&
    !progress.isGenerating;

  const totalToGenerate = rooms.length * selectedStyleIds.length;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white px-8 py-5">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-gray-900">
              Real Estate Staging
            </h1>
            <span className="text-2xl font-light text-gray-300">|</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/fal-logo.svg"
              alt="fal"
              className="h-14 w-auto"
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-8 py-8 pb-24">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Left Column */}
          <div className="space-y-6">
            <PresetGallery
              presets={PRESET_IMAGES}
              selectedIds={selectedPresetIds}
              onTogglePreset={handleTogglePreset}
              disabled={progress.isGenerating}
            />

            <RoomUpload
              onFileSelected={handleFileSelected}
              disabled={progress.isGenerating}
            />

            {rooms.length > 0 && (
              <SelectedRooms
                rooms={rooms}
                onRoomTypeChange={handleRoomTypeChange}
                onRemove={handleRemoveRoom}
                disabled={progress.isGenerating}
              />
            )}

            <StyleSelector
              styles={FURNISHING_STYLES}
              selectedIds={selectedStyleIds}
              onSelectionChange={setSelectedStyleIds}
              disabled={progress.isGenerating}
            />

            <div className="sticky bottom-16 z-10 space-y-3 rounded-lg bg-gray-50 pt-2">
              <button
                onClick={handleGenerate}
                disabled={!canGenerate}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-black px-4 py-3 text-sm font-semibold text-white transition-all hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-300"
              >
                {progress.isGenerating ? (
                  <>
                    <FalSpinner size="sm" className="text-white" />
                    <span>
                      Staging... {progress.completedCount}/
                      {progress.totalTasks}
                    </span>
                  </>
                ) : (
                  `Stage ${totalToGenerate} Image${totalToGenerate !== 1 ? "s" : ""}`
                )}
              </button>

              {error && (
                <div className="rounded-md bg-red-50 p-4 text-sm text-red-700">
                  {error}
                </div>
              )}
            </div>

            {results.length > 0 && (
              <div className="rounded-lg border border-gray-200 bg-white p-4">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Keyboard Shortcuts
                </p>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">
                      Navigate images
                    </span>
                    <div className="flex gap-1">
                      <kbd className="rounded bg-gray-100 px-2 py-1 font-mono text-xs text-gray-700">
                        &#8592;
                      </kbd>
                      <kbd className="rounded bg-gray-100 px-2 py-1 font-mono text-xs text-gray-700">
                        &#8594;
                      </kbd>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">
                      Compare with original
                    </span>
                    <kbd className="rounded bg-gray-100 px-2 py-1 font-mono text-xs text-gray-700">
                      SPACE
                    </kbd>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">
                      Regenerate
                    </span>
                    <kbd className="rounded bg-gray-100 px-2 py-1 font-mono text-xs text-gray-700">
                      R
                    </kbd>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column */}
          <div className="lg:col-span-2">
            <ResultsViewer
              results={results}
              rooms={rooms}
              onRegenerate={handleRegenerate}
              isRegenerating={isRegenerating}
              progress={progress}
            />
          </div>
        </div>
      </main>

      <footer className="fixed bottom-0 left-0 right-0 border-t border-gray-200 bg-white py-3">
        <p className="text-center text-sm text-gray-400">
          Powered by fal.ai
        </p>
      </footer>
    </div>
  );
}
