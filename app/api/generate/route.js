import { processJudgment } from "@/lib/pipeline";

export async function POST(request) {
  try {
    const { fileId } = await request.json();
    if (!fileId) return Response.json({ error: "fileId is required" }, { status: 400 });

    const caseRecord = await processJudgment(fileId);
    if (!caseRecord) return Response.json({ error: "Case not found. Run upload first" }, { status: 404 });

    return Response.json({
      actions: caseRecord.actionPlan ? [caseRecord.actionPlan] : [],
      summary: "Rule-based action plan generated successfully.",
      caseRecord,
    });
  } catch {
    return Response.json({ error: "AI generation failed" }, { status: 500 });
  }
}
