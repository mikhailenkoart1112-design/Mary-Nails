import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const scriptUrl = process.env.MARY_NAILS_APPS_SCRIPT_URL;

export async function GET() {
  try {
    if (!scriptUrl) {
      return NextResponse.json(
        {
          success: false,
          message: "MARY_NAILS_APPS_SCRIPT_URL не налаштовано",
        },
        { status: 500 }
      );
    }

    const response = await fetch(
      `${scriptUrl}?action=getServices`,
      {
        method: "GET",
        cache: "no-store",
      }
    );

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.ok ? 200 : 500,
    });
  } catch (error) {
    console.error("GET services error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Не вдалося завантажити послуги",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!scriptUrl) {
      return NextResponse.json(
        {
          success: false,
          message: "MARY_NAILS_APPS_SCRIPT_URL не налаштовано",
        },
        { status: 500 }
      );
    }

    const body = await request.json();

    const response = await fetch(scriptUrl, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.ok ? 200 : 500,
    });
  } catch (error) {
    console.error("POST services error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Не вдалося зберегти зміни",
      },
      { status: 500 }
    );
  }
}