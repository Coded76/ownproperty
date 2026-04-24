import { v2 as cloudinary } from "cloudinary";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

function canUseCloudinary() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

function configureCloudinary() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

async function uploadBuffer(buffer: Buffer) {
  if (!canUseCloudinary()) {
    throw new Error("Cloudinary is not configured. Set CLOUDINARY_* environment variables.");
  }

  configureCloudinary();

  return new Promise<string>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "estatehub/properties" },
      (error, result) => {
        if (error || !result?.secure_url) {
          reject(error ?? new Error("Upload failed."));
          return;
        }
        resolve(result.secure_url);
      }
    );

    stream.end(buffer);
  });
}

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get("content-type") ?? "";

    if (!contentType.includes("multipart/form-data")) {
      return NextResponse.json(
        { error: "Use multipart/form-data with a file field." },
        { status: 415 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "file field is required." }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const imageUrl = await uploadBuffer(Buffer.from(arrayBuffer));

    return NextResponse.json({ data: { imageUrl } }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Upload failed.";
    const status = message.toLowerCase().includes("configured") ? 503 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
