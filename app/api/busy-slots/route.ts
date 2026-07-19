import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const SCRIPT_URL = process.env.MARY_NAILS_APPS_SCRIPT_URL;

type BusySlotBody = {
  id?: string;
  date?: string;
  time?: string;
  reason?: string;
  active?: boolean;
};

async function parseResponse(response: Response) {
  const text = await response.text();

  try {
    return JSON.parse(text);
  } catch {
    return {
      success: false,
      message: "Apps Script повернув неправильну відповідь",
    };
  }
}

export async function GET() {
  try {
    if (!SCRIPT_URL) {
      return NextResponse.json(
        {
          success: false,
          busySlots: [],
          message: "MARY_NAILS_APPS_SCRIPT_URL не налаштовано",
        },
        { status: 500 }
      );
    }

    const response = await fetch(
      `${SCRIPT_URL}?action=getBusySlots`,
      {
        method: "GET",
        cache: "no-store",
      }
    );

    const result = await parseResponse(response);

    return NextResponse.json(
      {
        success: Boolean(result.success),
        busySlots: Array.isArray(result.busySlots)
          ? result.busySlots
          : [],
        message: result.message || "",
      },
      {
        status: result.success ? 200 : 500,
      }
    );
  } catch (error) {
    console.error("GET busy slots error:", error);

    return NextResponse.json(
      {
        success: false,
        busySlots: [],
        message: "Не вдалося отримати зайняті дати",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!SCRIPT_URL) {
      return NextResponse.json(
        {
          success: false,
          message: "MARY_NAILS_APPS_SCRIPT_URL не налаштовано",
        },
        { status: 500 }
      );
    }

    const body = (await request.json()) as BusySlotBody;

    const date = String(body.date || "").trim();
    const time = String(body.time || "").trim();
    const reason =
      String(body.reason || "").trim() ||
      (time === "ALL_DAY" ? "Вихідний" : "Зайнято");

    if (!date || !time) {
      return NextResponse.json(
        {
          success: false,
          message: "Дата і час обов’язкові",
        },
        { status: 400 }
      );
    }

    const response = await fetch(SCRIPT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify({
        action: "addBusySlot",
        id:
          body.id ||
          `busy-${Date.now()}-${Math.random()
            .toString(16)
            .slice(2)}`,
        date,
        time,
        reason,
        active: body.active ?? true,
      }),
      cache: "no-store",
    });

    const result = await parseResponse(response);

    return NextResponse.json(result, {
      status: result.success ? 200 : 500,
    });
  } catch (error) {
    console.error("POST busy slot error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Не вдалося зберегти зайнятий слот",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    if (!SCRIPT_URL) {
      return NextResponse.json(
        {
          success: false,
          message: "MARY_NAILS_APPS_SCRIPT_URL не налаштовано",
        },
        { status: 500 }
      );
    }

    const id = request.nextUrl.searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        {
          success: false,
          message: "ID обов’язковий",
        },
        { status: 400 }
      );
    }

    const response = await fetch(SCRIPT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify({
        action: "deleteBusySlot",
        id,
      }),
      cache: "no-store",
    });

    const result = await parseResponse(response);

    return NextResponse.json(result, {
      status: result.success ? 200 : 500,
    });
  } catch (error) {
    console.error("DELETE busy slot error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Не вдалося видалити зайнятий слот",
      },
      { status: 500 }
    );
  }
}