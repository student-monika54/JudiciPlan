import { extractInformation, generateActionPlan } from "@/lib/ai-simulation";
import { getCaseByFileId, getUpload, upsertCase } from "@/lib/db";
import { extractTextFromPdf } from "@/lib/parser";

function toWorkflowStatus(actionStatus) {
  if (actionStatus === "Completed") return "Completed";
  if (actionStatus === "In Progress") return "In Progress";
  return "Upcoming";
}

export async function processJudgment(fileId) {
  const upload = await getUpload(fileId);
  if (!upload) return null;

  const existing = await getCaseByFileId(fileId);
  if (existing?.extractedText && existing?.actionPlan) {
    return existing;
  }

  const extractedText = await extractTextFromPdf(upload.storedPath);
  const info = extractInformation(extractedText);
  const actionPlan = generateActionPlan(extractedText);

  const record = {
    id: existing?.id || `CASE-${Date.now()}`,
    fileId,
    fileName: upload.originalName,
    filePath: upload.storedPath,
    fileUrl: upload.fileUrl,
    extractedText,
    caseTitle: info.caseTitle,
    parties: info.parties,
    orderDate: info.orderDate,
    deadlines: actionPlan.deadline,
    responsibleDepartment: actionPlan.department,
    actionPlan: {
      action: actionPlan.action,
      actionType: actionPlan.actionType,
      department: actionPlan.department,
      deadline: actionPlan.deadline,
      priority: actionPlan.priority,
      confidence: actionPlan.confidence,
      sourceText: actionPlan.sourceText,
      status: existing?.actionPlan?.status || "Upcoming",
    },
    directives: info.keyDirectives,
    verificationStatus: existing?.verificationStatus || "pending",
    workflowStatus: toWorkflowStatus(existing?.actionPlan?.status),
    updatedAt: new Date().toISOString(),
  };

  await upsertCase(record);
  return record;
}