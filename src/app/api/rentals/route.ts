
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export const runtime = "nodejs";

// GET: Load all available rental cars
export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: "Please login first." },
        { status: 401 }
      );
    }

    const result = await db.query(`
      SELECT
        id,
        name,
        brand,
        model,
        year,
        description,
        specifications,
        rental_price,
        availability_status
      FROM public.cars
      WHERE rental_price IS NOT NULL
        AND rental_price > 0
        AND LOWER(TRIM(COALESCE(availability_status, ''))) = 'available'
      ORDER BY created_at DESC NULLS LAST, id DESC
    `);

    return NextResponse.json({
      success: true,
      cars: result.rows,
    });

  } catch (error) {
    console.error("Rental cars GET error:", error);

    return NextResponse.json(
      { error: "Unable to load rental cars." },
      { status: 500 }
    );
  }
}

// POST: Submit rental booking
export async function POST(request: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json(
        { error: "Please login first." },
        { status: 401 }
      );
    }

    if (session.user.role !== "customer") {
      return NextResponse.json(
        { error: "Customer account required." },
        { status: 403 }
      );
    }

    const body = await request.json();

    const {
      car_id,
      start_date,
      return_date,
      pickup_time,
      return_time,
    } = body;

    if (
      !car_id ||
      !/^\d+$/.test(String(car_id)) ||
      typeof start_date !== "string" ||
      typeof return_date !== "string" ||
      typeof pickup_time !== "string" ||
      typeof return_time !== "string"
    ) {
      return NextResponse.json(
        { error: "Please complete all booking fields." },
        { status: 400 }
      );
    }

    const datePattern = /^\d{4}-\d{2}-\d{2}$/;
    const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

    if (
      !datePattern.test(start_date) ||
      !datePattern.test(return_date) ||
      !timePattern.test(pickup_time) ||
      !timePattern.test(return_time)
    ) {
      return NextResponse.json(
        { error: "Invalid date or time format." },
        { status: 400 }
      );
    }

    const start = new Date(`${start_date}T00:00:00Z`);
    const end = new Date(`${return_date}T00:00:00Z`);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      start.toISOString().slice(0, 10) !== start_date ||
      end.toISOString().slice(0, 10) !== return_date
    ) {
      return NextResponse.json(
        { error: "Invalid booking dates." },
        { status: 400 }
      );
    }

    if (end < start) {
      return NextResponse.json(
        { error: "Return date must be after pickup date." },
        { status: 400 }
      );
    }

    if (
      start_date === return_date &&
      return_time <= pickup_time
    ) {
      return NextResponse.json(
        { error: "Return time must be after pickup time." },
        { status: 400 }
      );
    }

    const rentalDays = Math.max(
      1,
      Math.round(
        (end.getTime() - start.getTime()) /
          (1000 * 60 * 60 * 24)
      )
    );

    // Get selected rental car
    const carResult = await db.query(
      `SELECT id, rental_price, availability_status
       FROM public.cars
       WHERE id = $1
         AND rental_price IS NOT NULL
         AND rental_price > 0`,
      [car_id]
    );

    if (carResult.rows.length === 0) {
      return NextResponse.json(
        { error: "Rental car not found or rental price not configured." },
        { status: 404 }
      );
    }

    const car = carResult.rows[0];

    if (
      String(car.availability_status).trim().toLowerCase() !==
      "available"
    ) {
      return NextResponse.json(
        { error: "This car is not currently available." },
        { status: 409 }
      );
    }

    const dailyPrice = Number(car.rental_price);

    if (!Number.isFinite(dailyPrice) || dailyPrice <= 0) {
      return NextResponse.json(
        { error: "Invalid rental price." },
        { status: 400 }
      );
    }

    const totalAmount = dailyPrice * rentalDays;

    // Save booking
    const result = await db.query(
      `INSERT INTO public.rental_bookings
       (
         user_id,
         car_id,
         start_date,
         return_date,
         pickup_time,
         return_time,
         rental_days,
         daily_price,
         total_amount,
         status,
         created_at,
         updated_at
       )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'pending',NOW(),NOW())
       RETURNING *`,
      [
        session.user.id,
        car_id,
        start_date,
        return_date,
        pickup_time,
        return_time,
        rentalDays,
        dailyPrice,
        totalAmount,
      ]
    );

    return NextResponse.json(
      {
        success: true,
        message: "Rental booking submitted successfully.",
        booking: result.rows[0],
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Rental booking POST error:", error);

    return NextResponse.json(
      { error: "Unable to submit rental booking." },
      { status: 500 }
    );
  }
}
