
import { NextResponse } from "next/server";
import { createHash } from "node:crypto";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      return NextResponse.json(
        {
          success: false,
          message: "Cloudinary environment variables are missing.",
        },
        { status: 500 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: "No image file received." },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/") || file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { success: false, message: "Invalid image or file exceeds 10 MB." },
        { status: 400 }
      );
    }

    const timestamp = Math.floor(Date.now() / 1000);

    const signature = createHash("sha1")
      .update(`timestamp=${timestamp}${apiSecret}`)
      .digest("hex");

    const uploadData = new FormData();

    uploadData.append("file", file);
    uploadData.append("api_key", apiKey);
    uploadData.append("timestamp", String(timestamp));
    uploadData.append("signature", signature);

    const cloudinaryResponse = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: "POST",
        body: uploadData,
      }
    );

    const responseText = await cloudinaryResponse.text();

    let result;

    try {
      result = JSON.parse(responseText);
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Cloudinary returned an invalid response.",
        },
        { status: 502 }
      );
    }

    if (!cloudinaryResponse.ok || !result.secure_url) {
      console.error("Cloudinary error:", result.error);

      return NextResponse.json(
        {
          success: false,
          message:
            result.error?.message || "Cloudinary image upload failed.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      image: {
        id: result.public_id,
        url: result.secure_url,
        name: result.original_filename || file.name,
      },
    });
  } catch (error) {
    console.error("Cloudinary upload route error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Server error during image upload.",
      },
      { status: 500 }
    );
  }
}
