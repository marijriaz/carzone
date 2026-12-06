
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { headers } from "next/headers";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let client;

  try {
    // Verify customer session
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        {
          success: false,
          message: "Please login to submit your selling request.",
        },
        { status: 401 }
      );
    }

    const body = await request.json();

    const {
      brand,
      model,
      year,
      mileage,
      condition,
      price,
      description,
      images = [],
    } = body;

    // Validate required fields
    if (
      !brand ||
      !model ||
      !year ||
      !mileage ||
      !condition ||
      !price
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide all required car details.",
        },
        { status: 400 }
      );
    }

    if (!Array.isArray(images) || images.length > 10) {
      return NextResponse.json(
        {
          success: false,
          message: "Maximum 10 car images are allowed.",
        },
        { status: 400 }
      );
    }

    for (const image of images) {
      if (
        !image ||
        typeof image.id !== "string" ||
        typeof image.url !== "string" ||
        !image.url.startsWith("https://")
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid uploaded car image information.",
          },
          { status: 400 }
        );
      }
    }

    client = await db.connect();

    await client.query("BEGIN");

    // Save selling request
    const result = await client.query(
      `INSERT INTO public.car_selling_requests
      (
        user_id,
        brand,
        model,
        year,
        car_condition,
        mileage,
        expected_price,
        description,
        status,
        created_at,
        updated_at
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'pending',NOW(),NOW())
      RETURNING id`,
      [
        session.user.id,
        brand,
        model,
        Number(year),
        condition,
        Number(mileage),
        Number(price),
        description || "",
      ]
    );

    const requestId = result.rows[0].id;

    // Save uploaded image information
    for (const image of images) {
      await client.query(
        `INSERT INTO public.selling_request_images
        (
          request_id,
          image_url,
          cloudflare_image_id,
          created_at
        )
        VALUES ($1,$2,$3,NOW())`,
        [
          requestId,
          image.url,
          image.id,
        ]
      );
    }

    await client.query("COMMIT");

    return NextResponse.json({
      success: true,
      message: "Car selling request submitted successfully.",
      requestId,
    });
  } catch (error) {
    if (client) {
      await client.query("ROLLBACK");
    }

    console.error("Sell car API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to submit selling request. Please try again.",
      },
      { status: 500 }
    );
  } finally {
    client?.release();
  }
}
