export interface ImageDimensions {
  width: number;
  height: number;
}

export interface FurnishingStyle {
  id: string;
  name: string;
  description: string;
  prompt: string;
  previewColor: string;
}

export interface GenerationResult {
  id: string;
  styleId: string;
  styleName: string;
  variation: number;
  imageUrl: string | null;
  status: "pending" | "complete" | "error";
  error?: string;
}

export type ResultsGrid = GenerationResult[][];

export interface GenerationProgress {
  isGenerating: boolean;
  completedCount: number;
  totalTasks: number;
}
