"use client";

import Image from "next/image";
import { RoomImage, RoomType, ROOM_TYPE_LABELS } from "@/types";

interface SelectedRoomsProps {
  rooms: RoomImage[];
  onRoomTypeChange: (roomId: string, roomType: RoomType) => void;
  onRemove: (roomId: string) => void;
  disabled?: boolean;
}

const ROOM_TYPES: RoomType[] = [
  "living-room",
  "bedroom",
  "kitchen",
  "office",
  "dining-room",
];

export default function SelectedRooms({
  rooms,
  onRoomTypeChange,
  onRemove,
  disabled = false,
}: SelectedRoomsProps) {
  if (rooms.length === 0) return null;

  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-gray-700">
        Selected Rooms ({rooms.length})
      </label>
      <div className="max-h-[240px] space-y-2 overflow-y-auto">
        {rooms.map((room) => (
          <div
            key={room.id}
            className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-2"
          >
            <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-md">
              <Image
                src={room.previewUrl}
                alt="Room"
                fill
                sizes="56px"
                className="object-cover"
                unoptimized
              />
            </div>
            <div className="min-w-0 flex-1">
              <select
                value={room.roomType}
                onChange={(e) =>
                  onRoomTypeChange(room.id, e.target.value as RoomType)
                }
                disabled={disabled}
                className="w-full rounded-md border border-gray-300 bg-white px-2 py-1.5 text-sm text-gray-900 focus:border-black focus:outline-none focus:ring-1 focus:ring-black disabled:opacity-50"
              >
                {ROOM_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {ROOM_TYPE_LABELS[type]}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => onRemove(room.id)}
              disabled={disabled}
              className="flex-shrink-0 rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 disabled:opacity-50"
            >
              <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
