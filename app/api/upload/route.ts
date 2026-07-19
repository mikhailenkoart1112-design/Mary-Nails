import { NextResponse } from "next/server";

type UploadBody = {
  file?: string;
  fileName?: string;
  mimeType?: string;
};

export async function POST(request: Request) {
  try {
    const scriptUrl =
      process.env.MARY_NAILS_APPS_SCRIPT_URL;

    if (!scriptUrl) {
      return NextResponse.json(
        {
          success: false,
          message:
            "MARY_NAILS_APPS_SCRIPT_URL не знайдено в .env.local.",
        },
        { status: 500 }
      );
    }

    const body = (await request.json()) as UploadBody;

    if (!body.file) {
      return NextResponse.json(
        {
          success: false,
          message: "Файл для завантаження не передано.",
        },
        { status: 400 }
      );
    }

    const response = await fetch(scriptUrl, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify({
        action: "uploadImage",
        file: body.file,
        fileName:
          body.fileName || `mary-nails-${Date.now()}.jpg`,
        mimeType: body.mimeType || "image/jpeg",
      }),
      cache: "no-store",
      redirect: "follow",
    });

    const text = await response.text();

    let result: unknown;

    try {
      result = JSON.parse(text);
    } catch {
      return NextResponse.json(
        {
          success: false,
          message:
            text ||
            "Google Apps Script повернув неправильну відповідь.",
        },
        { status: 502 }
      );
    }

    if (!response.ok) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Не вдалося завантажити фото через Google Apps Script.",
        },
        { status: response.status }
      );
    }

    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Невідома помилка завантаження.";

    console.error("UPLOAD ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message,
      },
      { status: 500 }
    );
  }
}