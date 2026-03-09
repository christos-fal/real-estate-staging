import { fal } from "@fal-ai/client";
import { NextRequest, NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";

fal.config({
  credentials: process.env.FAL_KEY,
});

async function convertLocalImageToDataUrl(imagePath: string): Promise<string> {
  const relativePath = imagePath.startsWith("/") ? imagePath.slice(1) : imagePath;
  const fullPath = path.join(process.cwd(), "public", relativePath);

  const fileBuffer = await readFile(fullPath);
  const base64 = fileBuffer.toString("base64");

  const ext = path.extname(imagePath).toLowerCase();
  const mimeTypes: Record<string, string> = {
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
  };
  const mimeType = mimeTypes[ext] || "image/png";

  return `data:${mimeType};base64,${base64}`;
}

async function processImageUrls(urls: string[]): Promise<string[]> {
  return Promise.all(
    urls.map(async (url) => {
      if (url.startsWith("/")) {
        return convertLocalImageToDataUrl(url);
      }
      return url;
    })
  );
}

export async function POST(request: NextRequest) {
  try {
    const { model, input } = await request.json();

    if (!model || !input) {
      return NextResponse.json(
        { error: "Missing model or input" },
        { status: 400 }
      );
    }

    const processedInput = { ...input };
    if (input.image_urls && Array.isArray(input.image_urls)) {
      processedInput.image_urls = await processImageUrls(input.image_urls);
    }

    const result = await fal.subscribe(model, {
      input: processedInput,
      logs: true,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Fal API error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
