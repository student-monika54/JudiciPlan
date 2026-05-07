function toISODate(date) {
  return date.toISOString().slice(0, 10);
}

function addDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return toISODate(date);
}

function parseDurationToDays(text) {
  const dayMatch = text.match(/within\s+(\d{1,3})\s+days?/i);
  if (dayMatch) return Number(dayMatch[1]);

  const weekMatch = text.match(/within\s+(\d{1,2})\s+weeks?/i);
  if (weekMatch) return Number(weekMatch[1]) * 7;

  const monthMatch = text.match(/within\s+(\d{1,2})\s+months?/i);
  if (monthMatch) return Number(monthMatch[1]) * 30;

  return 30;
}

function extractCaseTitle(text) {
  const titleMatch = text.match(/([A-Za-z0-9().,&\-\s]+?\s+v(?:s|\.)\s+[A-Za-z0-9().,&\-\s]+)/i);
  return titleMatch?.[1]?.trim() || "Unknown Case";
}

function extractOrderDate(text) {
  const dateMatch = text.match(
    /(?:Date of Order|Order Date|Dated|Date)\s*[:\-]?\s*([A-Za-z0-9,\-/ ]{6,30})/i,
  );
  return dateMatch?.[1]?.trim() || toISODate(new Date());
}

function splitSentences(text) {
  return text
    .split(/(?<=[.?!])\s+|\r?\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function extractInformation(text) {
  const lines = splitSentences(text);
  const parties = extractCaseTitle(text);
  const keyDirectives = lines.filter((line) => /(directed|ordered|shall|is hereby ordered|must|compliance)/i.test(line));
  const firstDirective = keyDirectives[0] || "No explicit directive found";
  const deadlineLine = lines.find((line) => /(within\s+\d+\s+(?:days?|weeks?|months?))/i.test(line)) || "";

  return {
    caseTitle: extractCaseTitle(text),
    parties,
    orderDate: extractOrderDate(text),
    keyDirectives,
    directiveLine: firstDirective,
    deadlineLine,
  };
}

export function generateActionPlan(text) {
  const lower = text.toLowerCase();
  const info = extractInformation(text);
  const days = parseDurationToDays(info.deadlineLine || info.directiveLine);
  const actionType = /file appeal|prefer appeal|appeal/i.test(lower) ? "Appeal" : "Compliance";

  let department = "Law Department";
  if (/municipal|corporation|ward/i.test(lower)) department = "Municipal Department";
  else if (/police|commissioner/i.test(lower)) department = "Police Department";
  else if (/state|government|secretary/i.test(lower)) department = "State Department";

  let priority = "Low";
  if (days < 7) priority = "High";
  else if (days < 30) priority = "Medium";

  const confidence = Math.min(
    98,
    45
      + (info.keyDirectives.length > 0 ? 20 : 0)
      + (info.deadlineLine ? 20 : 0)
      + (/appeal|compliance/.test(lower) ? 10 : 0),
  );

  return {
    action: actionType === "Appeal" ? "File Appeal" : "Complete Compliance",
    actionType,
    deadline: addDays(days),
    deadlineDays: days,
    department,
    priority,
    confidence,
    sourceText: info.directiveLine,
    caseDetails: info,
  };
}
