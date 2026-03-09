import { fal } from "@fal-ai/client";
import { NextRequest, NextResponse } from "next/server";

fal.config({
  credentials: process.env.FAL_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const { model, input } = await request.json();

    if (!model || !input) {
      return NextResponse.json(
        { error: "Missing model or input" },
        { status: 400 }
      );
    }

    const result = await fal.subscribe(model, {
      input,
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
