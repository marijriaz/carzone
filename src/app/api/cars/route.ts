import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

type ListingType = "rent" | "buy" | "both";
type CarSource = "cars" | "buy_cars";

class ValidationError extends Error {}

function hasField(body: any, field: string) {
  return Object.prototype.hasOwnProperty.call(body, field);
}

// ADMIN AUTHENTICATION
async function checkAdmin() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const roles = String(session?.user.role ?? "")
    .split(",")
    .map((role) => role.trim().toLowerCase());

  return roles.includes("admin");
}

// NORMALIZE LISTING TYPE
function normalizeListingType(value: any): ListingType | null {
  const type = String(value ?? "").trim().toLowerCase();

  if (["rent", "rental", "rental only", "for rent"].includes(type)) {
    return "rent";
  }

  if (["buy", "sale", "sale only", "for sale"].includes(type)) {
    return "buy";
  }

  if (
    ["both", "rent & sale", "rental & sale", "rent and sale"].includes(type)
  ) {
    return "both";
  }

  return null;
}

// VALIDATE CAR DETAILS
function validateCar(body: any) {
  const name = String(body.name ?? "").trim();
  const brand = String(body.brand ?? "").trim();
  const model = String(body.model ?? "").trim();
  const year = Number(body.year);

  const listingType = normalizeListingType(body.listing_type);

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
    !listingType
  ) {
    throw new ValidationError("Please enter valid car details.");
  }

  if (
    (rental !== null &&
      (!Number.isFinite(rental) || rental <= 0)) ||
    (selling !== null &&
      (!Number.isFinite(selling) || selling <= 0))
  ) {
    throw new ValidationError("Please enter valid car prices.");
  }

  if (listingType === "rent" && rental === null) {
    throw new ValidationError("Rental price is required.");
  }

  if (listingType === "buy" && selling === null) {
    throw new ValidationError("Selling price is required.");
  }

  if (
    listingType === "both" &&
    (rental === null || selling === null)
  ) {
    throw new ValidationError(
      "Both rental and selling prices are required."
    );
  }

  return {
    name,
    brand,
    model,
    year,
    listingType,
    rental,
    selling,
    description: String(body.description ?? "").trim() || null,
    imageUrl: String(body.image_url ?? "").trim() || null,
    availability: String(
      body.availability_status ?? "available"
    ).trim(),
    specifications: body.specifications ?? {},
  };
}

// =====================================================
// GET: FETCH ALL RENTAL AND SALE CARS
// =====================================================


export async function GET() {
  try {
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
            IN ('both','rent & sale','rental & sale','rent and sale')
            THEN 'both'

          WHEN LOWER(TRIM(COALESCE(c.listing_type::text,'')))
            IN ('rent','rental','for rent','rental only')
            THEN 'rent'

          WHEN LOWER(TRIM(COALESCE(c.listing_type::text,'')))
            IN ('buy','sale','for sale','sale only')
            THEN 'buy'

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
    console.error("Fetch cars error:", error);

    return NextResponse.json(
      { error: "Unable to fetch cars from database." },
      { status: 500 }
    );
  }
}

// =====================================================
// POST: ADD NEW CAR
// =====================================================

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
    let source: CarSource;

    // SALE CAR
    if (car.listingType === "buy") {
      source = "buy_cars";

      result = await db.query(
        `INSERT INTO public.buy_cars (
          name,
          brand,
          model,
          year,
          description,
          specifications,
          selling_price,
          availability_status,
          image_url
        )
        VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7,$8,$9)
        RETURNING *`,
        [
          car.name,
          car.brand,
          car.model,
          car.year,
          car.description,
          JSON.stringify(car.specifications),
          car.selling,
          car.availability,
          car.imageUrl,
        ]
      );

    } else {
      // RENTAL OR BOTH
      source = "cars";

      result = await db.query(
        `INSERT INTO public.cars (
          name,
          brand,
          model,
          year,
          description,
          specifications,
          rental_price,
          selling_price,
          listing_type,
          availability_status,
          image_url,
          created_at,
          updated_at
        )
        VALUES (
          $1,$2,$3,$4,$5,$6::jsonb,$7,$8,$9,$10,$11,NOW(),NOW()
        )
        RETURNING *`,
        [
          car.name,
          car.brand,
          car.model,
          car.year,
          car.description,
          JSON.stringify(car.specifications),
          car.rental,
          car.selling,
          car.listingType,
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
        source,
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
      {
        status: error instanceof ValidationError ? 400 : 500,
      }
    );
  }
}

// =====================================================
// PUT: UPDATE CAR DETAILS, PRICES, IMAGE AND STATUS
// =====================================================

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
    const source = body.source as CarSource;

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

    const hasDescription = hasField(body, "description");
    const hasSpecifications = hasField(body, "specifications");
    const hasAvailability = hasField(body, "availability_status");
    const hasImage = hasField(body, "image_url");

    // UPDATE SALE TABLE
    if (source === "buy_cars") {

      if (car.listingType !== "buy") {
        throw new ValidationError(
          "Cars in the Sale table must remain Sale listings. Use the Sale listing type."
        );
      }

      result = await db.query(
        `UPDATE public.buy_cars SET

          name = $1,
          brand = $2,
          model = $3,
          year = $4,

          description = CASE
            WHEN $5 THEN $6
            ELSE description
          END,

          specifications = CASE
            WHEN $7 THEN $8::jsonb
            ELSE specifications
          END,

          selling_price = $9,

          availability_status = CASE
            WHEN $10 THEN $11
            ELSE availability_status
          END,

          image_url = CASE
            WHEN $12 THEN $13
            ELSE image_url
          END

        WHERE id = $14

        RETURNING *`,
        [
          car.name,
          car.brand,
          car.model,
          car.year,
          hasDescription,
          car.description,
          hasSpecifications,
          JSON.stringify(car.specifications),
          car.selling,
          hasAvailability,
          car.availability,
          hasImage,
          car.imageUrl,
          id,
        ]
      );

    } else {

      // UPDATE RENTAL / BOTH TABLE

      result = await db.query(
        `UPDATE public.cars SET

          name = $1,
          brand = $2,
          model = $3,
          year = $4,

          description = CASE
            WHEN $5 THEN $6
            ELSE description
          END,

          specifications = CASE
            WHEN $7 THEN $8::jsonb
            ELSE specifications
          END,

          rental_price = $9,
          selling_price = $10,
          listing_type = $11,

          availability_status = CASE
            WHEN $12 THEN $13
            ELSE availability_status
          END,

          image_url = CASE
            WHEN $14 THEN $15
            ELSE image_url
          END,

          updated_at = NOW()

        WHERE id = $16

        RETURNING *`,
        [
          car.name,
          car.brand,
          car.model,
          car.year,
          hasDescription,
          car.description,
          hasSpecifications,
          JSON.stringify(car.specifications),
          car.rental,
          car.selling,
          car.listingType,
          hasAvailability,
          car.availability,
          hasImage,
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
      {
        status: error instanceof ValidationError ? 400 : 500,
      }
    );
  }
}

// =====================================================
// DELETE: DELETE CAR FROM CORRECT DATABASE TABLE
// =====================================================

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
      `DELETE FROM ${table}
       WHERE id = $1
       RETURNING id`,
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
      deletedId: result.rows[0].id,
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
