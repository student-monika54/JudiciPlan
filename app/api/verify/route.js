import { getCase, getCaseByFileId, upsertCase } from "@/lib/db";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const caseId = searchParams.get("caseId");
  const fileId = searchParams.get("fileId");

  const caseRecord = caseId ? await getCase(caseId) : await getCaseByFileId(fileId);
  if (!caseRecord) return Response.json({ error: "Case not found" }, { status: 404 });
  return Response.json(caseRecord);
}

export async function POST(request) {
  try {
    const body = await request.json();
    const existing = await getCase(body.caseId);
    if (!existing) return Response.json({ error: "Case not found" }, { status: 404 });

    const decision = body.decision || "approved";
    const updatedPlan = {
      ...existing.actionPlan,
      ...(body.updates || {}),
      status: body.updates?.status || existing.actionPlan?.status || "Upcoming",
    };

    const verificationStatus = decision === "reject" ? "rejected" : "approved";
    const updated = {
      ...existing,
      actionPlan: updatedPlan,
      verificationStatus,
      workflowStatus: updatedPlan.status,
      verifiedAt: new Date().toISOString(),
    };

    await upsertCase(updated);
    return Response.json(updated);
  } catch {
    return Response.json({ error: "Verification save failed" }, { status: 500 });
  }
}
