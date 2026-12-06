
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// GET: Load available buying cars
export async function GET() {
  try {
    const result = await db.query(`
      SELECT
        id,
        name,
        brand,
        model,
        year,
        description,
        specifications,
        selling_price,
        availability_status,
        image_url
      FROM public.buy_cars
      WHERE LOWER(TRIM(availability_status)) = 'available'
      ORDER BY id DESC
    `);

    return NextResponse.json({
      success: true,
      total: result.rows.length,
      cars: result.rows,
    });

  } catch (error) {
    console.error("Buy cars GET error:", error);

    return NextResponse.json(
      { success: false, error: "Unable to load cars." },
      { status: 500 }
    );
  }
}

// POST: Submit customer purchase request
export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { success: false, error: "Please login first." },
        { status: 401 }
      );
    }

    if (session.user.role !== "customer") {
      return NextResponse.json(
        { success: false, error: "Customer account required." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const carId = String(body.car_id ?? "").trim();

    if (!/^\d+$/.test(carId)) {
      return NextResponse.json(
        { success: false, error: "Please select a valid car." },
        { status: 400 }
      );
    }

    // Verify selected car
    const carResult = await db.query(
      `SELECT id, selling_price, availability_status
       FROM public.buy_cars
       WHERE id = $1`,
      [carId]
    );

    if (carResult.rows.length === 0) {
      return NextResponse.json(
        { success: false, error: "Selected car not found." },
        { status: 404 }
      );
    }

    const car = carResult.rows[0];

    if (
      String(car.availability_status).trim().toLowerCase()
      !== "available"
    ) {
      return NextResponse.json(
        { success: false, error: "Car is not available." },
        { status: 409 }
      );
    }

    const price = Number(car.selling_price);

    if (!Number.isFinite(price) || price <= 0) {
      return NextResponse.json(
        { success: false, error: "Invalid car price." },
        { status: 400 }
      );
    }

    // Save order in separate BUY orders table
    const result = await db.query(
      `INSERT INTO public.buy_orders
       (
         user_id,
         buy_car_id,
         selling_price,
         status,
         created_at,
         updated_at
       )
       VALUES ($1, $2, $3, 'pending', NOW(), NOW())
       RETURNING *`,
      [
        session.user.id,
        car.id,
        price,
      ]
    );

    return NextResponse.json(
      {
        success: true,
        message: "Purchase request submitted successfully.",
        order: result.rows[0],
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Purchase order POST error:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Unable to submit purchase request. Please try again.",
      },
      { status: 500 }
    );
  }
}
