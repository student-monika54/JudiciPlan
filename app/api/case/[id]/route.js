import { getCase } from "@/lib/db";

export async function GET(_request, { params }) {
  try {
    const { id } = await params;
    const caseData = await getCase(id);
    if (!caseData) return Response.json({ error: "Case not found" }, { status: 404 });
    return Response.json(caseData);
  } catch {
    return Response.json({ error: "Could not fetch case" }, { status: 500 });
  }
}
