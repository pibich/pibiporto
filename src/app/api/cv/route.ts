import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

const DEFAULT_CV_PATH = "/CV_Vincent%20Bryan.pdf";

export async function GET() {
  try {
    const settings = await getSettings();
    const cvUrl = settings.cv_url?.trim();

    if (cvUrl && cvUrl !== DEFAULT_CV_PATH && cvUrl !== "/CV_Vincent Bryan.pdf") {
      if (cvUrl.startsWith("http://") || cvUrl.startsWith("https://")) {
        const response = await fetch(cvUrl, { cache: "no-store" });
        if (response.ok) {
          const contentType =
            response.headers.get("content-type") || "application/pdf";

          // Jika berupa halaman web eksternal (misal link Google Drive / Notion), redirect langsung
          if (contentType.includes("text/html")) {
            return NextResponse.redirect(cvUrl);
          }

          const arrayBuffer = await response.arrayBuffer();
          return new NextResponse(arrayBuffer, {
            status: 200,
            headers: {
              "Content-Type": contentType,
              "Content-Disposition":
                'attachment; filename="CV_Vincent_Bryan.pdf"',
              "Content-Length": arrayBuffer.byteLength.toString(),
              "Cache-Control": "no-store, no-cache, must-revalidate",
            },
          });
        }
        // Fallback redirect jika fetch langsung tidak berhasil
        return NextResponse.redirect(cvUrl);
      }
    }

    const filePath = path.join(process.cwd(), "public", "CV_Vincent Bryan.pdf");
    const buffer = await fs.readFile(filePath);

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="CV_Vincent_Bryan.pdf"',
        "Content-Length": buffer.length.toString(),
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  } catch (error) {
    console.error("Error serving CV:", error);
    return new NextResponse("CV file not found", { status: 404 });
  }
}

