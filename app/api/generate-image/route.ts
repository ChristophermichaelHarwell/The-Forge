import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

type GenerateImageRequest = {
  prompt?: string;
  contextTitle?: string;
  contextCategory?: string;
  sceneType?: "struggle" | "miracle" | "cross";
};

export async function POST(req: NextRequest) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "Missing OPENAI_API_KEY environment variable." },
        { status: 500 }
      );
    }

    const body = (await req.json()) as GenerateImageRequest;
    const prompt = body.prompt?.trim();

    if (!prompt) {
      return NextResponse.json(
        { error: "A prompt is required." },
        { status: 400 }
      );
    }

    const safePrompt = [
      prompt,
      "Create a respectful, reverent, non-graphic spiritual illustration.",
      "Avoid text in the image.",
      "Do not include logos, watermarks, or modern branding.",
    ].join(" ");

    const result = await client.images.generate({
      model: "gpt-image-1",
      prompt: safePrompt,
      size: "1024x1024",
    });

    const imageBase64 = result.data?.[0]?.b64_json;
    if (!imageBase64) {
      return NextResponse.json(
        { error: "The image service did not return an image." },
        { status: 502 }
      );
    }

    const imageUrl = `data:image/png;base64,${imageBase64}`;

    return NextResponse.json({
      imageUrl,
      meta: {
        contextTitle: body.contextTitle ?? null,
        contextCategory: body.contextCategory ?? null,
        sceneType: body.sceneType ?? null,
      },
    });
  } catch (error) {
    console.error("/api/generate-image failed", error);

    return NextResponse.json(
      { error: "Failed to generate image." },
      { status: 500 }
    );
  }
}