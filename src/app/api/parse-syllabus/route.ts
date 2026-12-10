import { NextResponse } from "next/server";
import JSZip from "jszip";
import { extractText } from "unpdf";
import { parseSyllabusText } from "@/lib/syllabusParser";

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

async function extractDocxText(buffer: ArrayBuffer): Promise<string> {
  const zip = await JSZip.loadAsync(buffer);
  const docFile = zip.file("word/document.xml");
  if (!docFile) return "";
  const xml = await docFile.async("string");
  const withBreaks = xml
    .replace(/<w:br[^>]*\/>/gi, "\n")
    .replace(/<\/w:p>/gi, "\n")
    .replace(/<\/w:tr>/gi, "\n")
    .replace(/<w:tab[^>]*\/>/gi, " ");
  const stripped = withBreaks.replace(/<[^>]+>/g, "");
  return decodeXmlEntities(stripped);
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const subjectName =
      String(formData.get("subjectName") || "Subject").trim() || "Subject";

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please attach a PDF, DOCX, or TXT syllabus file." },
        { status: 400 }
      );
    }

    const name = file.name.toLowerCase();
    const mime = (file.type || "").toLowerCase();
    let rawText = "";

    if (name.endsWith(".pdf") || mime.includes("pdf")) {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const result = await extractText(bytes, { mergePages: true });
      rawText = typeof result.text === "string" ? result.text : "";
    } else if (
      name.endsWith(".docx") ||
      mime.includes("wordprocessingml")
    ) {
      rawText = await extractDocxText(await file.arrayBuffer());
    } else if (
      name.endsWith(".txt") ||
      name.endsWith(".md") ||
      name.endsWith(".csv") ||
      mime.startsWith("text/")
    ) {
      rawText = await file.text();
    } else {
      return NextResponse.json(
        {
          error:
            "Unsupported file type. Upload a PDF, DOCX, TXT, or MD syllabus — or paste the syllabus text directly.",
        },
        { status: 400 }
      );
    }

    const modules = parseSyllabusText(rawText, subjectName);
    if (modules.length === 0) {
      return NextResponse.json(
        {
          rawText,
          modules: [],
          warning:
            "No selectable syllabus text was found (e.g. a scanned image PDF). Try pasting the syllabus text instead!",
        },
        { status: 200 }
      );
    }

    return NextResponse.json({ rawText, modules });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to parse syllabus file.",
      },
      { status: 500 }
    );
  }
}
