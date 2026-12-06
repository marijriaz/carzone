
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

async function checkAdmin() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const roles = String(session?.user.role ?? "")
    .split(",")
    .map((role) => role.trim());

  return roles.includes("admin");
}

function validateCar(body: any) {
  const name = String(body.name ?? "").trim();
  const brand = String(body.brand ?? "").trim();
  const model = String(body.model ?? "").trim();
  const year = Number(body.year);
  const type = String(body.listing_type ?? "").toLowerCase();

  const rental =
    body.rental_price === "" || body.rental_price == null
      ? null
      : Number(body.rental_price);

  const selling =
    body.selling_price === "" || body.selling_price == null
      ? null
      : Number(body.selling_price);

  if (
    !name ||
    !brand ||
    !model ||
    !Number.isInteger(year) ||
    year < 1900 ||
    !["rent", "buy"].includes(type)
  ) {
    throw new Error(
      "Enter valid details and select Rental or Sale."
    );
  }

  if (
    (rental !== null &&
      (!Number.isFinite(rental) || rental <= 0)) ||
    (selling !== null &&
      (!Number.isFinite(selling) || selling <= 0))
  ) {
    throw new Error("Enter valid car prices.");
  }

  if (type === "rent" && rental === null) {
    throw new Error("Rental price is required.");
  }

  if (type === "buy" && selling === null) {
    throw new Error("Selling price is required.");
  }

  return {
    name,
    brand,
    model,
    year,
    type,
    rental,
    selling,
    description: String(body.description ?? "").trim() || null,
    imageUrl: String(body.image_url ?? "").trim() || null,
    availability: String(
      body.availability_status || "available"
    ).trim(),
    specifications: JSON.stringify(body.specifications ?? {}),
  };
}

// GET: Fetch Rental Cars + Sale Cars
export async function GET() {
  try {
    if (!(await checkAdmin())) {
      return NextResponse.json(
        { error: "Admin access required." },
        { status: 403 }
      );
    }

    const result = await db.query(`
      SELECT
        c.id::text AS id,
        'cars'::text AS source,
        c.name,
        c.brand,
        c.model,
        c.year,
        c.description,
        c.specifications,
        c.rental_price::numeric AS rental_price,
        c.selling_price::numeric AS selling_price,

        CASE
          WHEN LOWER(TRIM(COALESCE(c.listing_type::text,'')))
            IN ('rent','rental','for rent')
            THEN 'rent'
          WHEN LOWER(TRIM(COALESCE(c.listing_type::text,'')))
            IN ('buy','sale','for sale')
            THEN 'buy'
          WHEN LOWER(TRIM(COALESCE(c.listing_type::text,'')))
            IN ('both','rent & sale','rental & sale')
            THEN 'both'
          WHEN c.rental_price IS NOT NULL
            AND c.selling_price IS NOT NULL
            THEN 'both'
          WHEN c.rental_price IS NOT NULL
            THEN 'rent'
          WHEN c.selling_price IS NOT NULL
            THEN 'buy'
          ELSE 'unknown'
        END AS listing_type,

        c.availability_status,
        c.image_url,
        c.created_at AS sort_date

      FROM public.cars c

      UNION ALL

      SELECT
        b.id::text AS id,
        'buy_cars'::text AS source,
        b.name,
        b.brand,
        b.model,
        b.year,
        b.description,
        b.specifications,
        NULL::numeric AS rental_price,
        b.selling_price::numeric AS selling_price,
        'buy'::text AS listing_type,
        b.availability_status,
        b.image_url,
        NULL::timestamptz AS sort_date

      FROM public.buy_cars b

      ORDER BY sort_date DESC NULLS LAST, source, id DESC
    `);

    const cars = result.rows;

    return NextResponse.json({
      success: true,
      total: cars.length,
      rentalCount: cars.filter(
        (car: any) => ["rent", "both"].includes(car.listing_type)
      ).length,
      saleCount: cars.filter(
        (car: any) => ["buy", "both"].includes(car.listing_type)
      ).length,
      cars,
    });

  } catch (error) {
    console.error("Fetch all cars error:", error);

    return NextResponse.json(
      { error: "Unable to fetch cars. Check server logs." },
      { status: 500 }
    );
  }
}

// POST: Add Rental or Sale Car
export async function POST(request: Request) {
  try {
    if (!(await checkAdmin())) {
      return NextResponse.json(
        { error: "Admin access required." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const car = validateCar(body);

    let result;

    if (car.type === "buy") {
      result = await db.query(
        `INSERT INTO public.buy_cars (
          name, brand, model, year,
          description, specifications,
          selling_price, availability_status, image_url
        )
        VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7,$8,$9)
        RETURNING *`,
        [
          car.name,
          car.brand,
          car.model,
          car.year,
          car.description,
          car.specifications,
          car.selling,
          car.availability,
          car.imageUrl,
        ]
      );
    } else {
      result = await db.query(
        `INSERT INTO public.cars (
          name, brand, model, year,
          description, specifications,
          rental_price, selling_price,
          listing_type, availability_status,
          image_url, created_at, updated_at
        )
        VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7,NULL,'rent',$8,$9,NOW(),NOW())
        RETURNING *`,
        [
          car.name,
          car.brand,
          car.model,
          car.year,
          car.description,
          car.specifications,
          car.rental,
          car.availability,
          car.imageUrl,
        ]
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Car added successfully.",
        car: result.rows[0],
        source: car.type === "buy" ? "buy_cars" : "cars",
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Add car error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to add car.",
      },
      { status: 400 }
    );
  }
}

// PUT: Update car and price
export async function PUT(request: Request) {
  try {
    if (!(await checkAdmin())) {
      return NextResponse.json(
        { error: "Admin access required." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const id = Number(body.id);
    const source = body.source;

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { error: "Valid car ID is required." },
        { status: 400 }
      );
    }

    if (!["cars", "buy_cars"].includes(source)) {
      return NextResponse.json(
        { error: "Valid car source is required." },
        { status: 400 }
      );
    }

    const car = validateCar(body);

    let result;

    if (source === "buy_cars") {
      if (car.type !== "buy") {
        throw new Error("Sale cars must have Sale listing type.");
      }

      result = await db.query(
        `UPDATE public.buy_cars SET
          name=$1,
          brand=$2,
          model=$3,
          year=$4,
          description=$5,
          specifications=$6::jsonb,
          selling_price=$7,
          availability_status=$8,
          image_url=COALESCE($9,image_url)
        WHERE id=$10
        RETURNING *`,
        [
          car.name,
          car.brand,
          car.model,
          car.year,
          car.description,
          car.specifications,
          car.selling,
          car.availability,
          car.imageUrl,
          id,
        ]
      );
    } else {
      if (car.type !== "rent") {
        throw new Error("Rental cars must have Rental listing type.");
      }

      result = await db.query(
        `UPDATE public.cars SET
          name=$1,
          brand=$2,
          model=$3,
          year=$4,
          description=$5,
          specifications=$6::jsonb,
          rental_price=$7,
          listing_type='rent',
          availability_status=$8,
          image_url=COALESCE($9,image_url),
          updated_at=NOW()
        WHERE id=$10
        RETURNING *`,
        [
          car.name,
          car.brand,
          car.model,
          car.year,
          car.description,
          car.specifications,
          car.rental,
          car.availability,
          car.imageUrl,
          id,
        ]
      );
    }

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: "Car not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Car updated successfully.",
      car: result.rows[0],
      source,
    });

  } catch (error) {
    console.error("Update car error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to update car.",
      },
      { status: 400 }
    );
  }
}

// DELETE: Delete from the correct table
export async function DELETE(request: Request) {
  try {
    if (!(await checkAdmin())) {
      return NextResponse.json(
        { error: "Admin access required." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);

    const id = Number(searchParams.get("id"));
    const source = searchParams.get("source");

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { error: "Valid car ID is required." },
        { status: 400 }
      );
    }

    if (!["cars", "buy_cars"].includes(source || "")) {
      return NextResponse.json(
        { error: "Car source is required." },
        { status: 400 }
      );
    }

    const table =
      source === "buy_cars"
        ? "public.buy_cars"
        : "public.cars";

    const result = await db.query(
      `DELETE FROM ${table} WHERE id=$1 RETURNING id`,
      [id]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: "Car not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Car deleted successfully.",
      source,
    });

  } catch (error) {
    console.error("Delete car error:", error);

    return NextResponse.json(
      { error: "Unable to delete car. Check server logs." },
      { status: 500 }
    );
  }
}
