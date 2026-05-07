import { processJudgment } from "@/lib/pipeline";

export async function POST(request) {
  try {
    const { fileId } = await request.json();
    if (!fileId) return Response.json({ error: "fileId is required" }, { status: 400 });

    const caseRecord = await processJudgment(fileId);
    if (!caseRecord) return Response.json({ error: "File not found" }, { status: 404 });

    return Response.json({
      fileId,
      extractedText: caseRecord.extractedText,
      structured: {
        caseTitle: caseRecord.caseTitle,
        parties: caseRecord.parties,
        orderDate: caseRecord.orderDate,
      },
      fileName: caseRecord.fileName,
    });
  } catch {
    return Response.json({ error: "Extraction failed" }, { status: 500 });
  }
}
