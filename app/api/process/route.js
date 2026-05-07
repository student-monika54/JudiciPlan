import { processJudgment } from "@/lib/pipeline";

export async function POST(request) {
  try {
    const { fileId } = await request.json();
    if (!fileId) return Response.json({ error: "fileId is required" }, { status: 400 });

    const result = await processJudgment(fileId);
    if (!result) return Response.json({ error: "Uploaded file not found" }, { status: 404 });

    return Response.json({
      caseId: result.id,
      extracted: {
        caseTitle: result.caseTitle,
        parties: result.parties,
        orderDate: result.orderDate,
        directives: result.directives,
      },
      actionPlan: result.actionPlan,
    });
  } catch {
    return Response.json({ error: "Processing failed" }, { status: 500 });
  }
}
