import { getApprovedCases } from "@/lib/db";

export async function GET() {
  try {
    const cases = await getApprovedCases();
    const items = cases.map((item) => ({
      caseId: item.id,
      caseTitle: item.caseTitle,
      department: item.actionPlan?.department || "Law Department",
      deadline: item.actionPlan?.deadline || item.deadlines,
      priority: item.actionPlan?.priority || "Low",
      status: item.actionPlan?.status || "Upcoming",
    }));
    return Response.json({ items });
  } catch {
    return Response.json({ error: "Dashboard fetch failed" }, { status: 500 });
  }
}
