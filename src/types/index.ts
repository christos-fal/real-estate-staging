export interface ImageDimensions {
  width: number;
  height: number;
}

export type RoomType =
  | "living-room"
  | "bedroom"
  | "kitchen"
  | "office"
  | "dining-room";

export const ROOM_TYPE_LABELS: Record<RoomType, string> = {
  "living-room": "Living Room",
  bedroom: "Bedroom",
  kitchen: "Kitchen",
  office: "Office",
  "dining-room": "Dining Room",
};

export interface RoomImage {
  id: string;
  previewUrl: string;
  file: File | null;
  roomType: RoomType;
  isPreset: boolean;
  publicPath?: string;
}

export interface FurnishingStyle {
  id: string;
  name: string;
  description: string;
}

export interface GenerationResult {
  id: string;
  roomImageId: string;
  styleId: string;
  styleName: string;
  roomType: RoomType;
  imageUrl: string | null;
  status: "pending" | "complete" | "error";
  error?: string;
}

export interface GenerationProgress {
  isGenerating: boolean;
  completedCount: number;
  totalTasks: number;
}
