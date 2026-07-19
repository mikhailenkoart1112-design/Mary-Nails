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
      `${scriptUrl}?action=getSettings&t=${Date.now()}`,
      {
        method: "GET",
        cache: "no-store",
      }
    );

    const data = await response.json();

    return NextResponse.json(data, {
      status: data.success ? 200 : 500,
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  } catch (error) {
    console.error("GET settings error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Не вдалося завантажити налаштування",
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

    const settings =
      body &&
      typeof body === "object" &&
      "settings" in body
        ? body.settings
        : body;

    const response = await fetch(scriptUrl, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify({
        action: "saveSettings",
        settings,
      }),
      cache: "no-store",
    });

    const data = await response.json();

    return NextResponse.json(data, {
      status: data.success ? 200 : 500,
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  } catch (error) {
    console.error("POST settings error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Не вдалося зберегти налаштування",
      },
      { status: 500 }
    );
  }
}