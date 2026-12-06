
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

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
    console.error("BUY CARS ERROR:", error);

    return NextResponse.json(
      { success: false, error: "Unable to load cars." },
      { status: 500 }
    );
  }
}
