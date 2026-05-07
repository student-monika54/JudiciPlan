function addDays(baseDate, days) {
  const date = new Date(baseDate);
  date.setDate(date.getDate() + days);
  return date;
}

function formatDate(date) {
  return date.toISOString().slice(0, 10);
}

function extractSentence(text, keywordRegex, fallback) {
  const sentences = text
    .split(/(?:\r?\n|(?<=[.!?]))\s+/)
    .map((sentence) => sentence.trim())
    .filter(Boolean);

  return sentences.find((sentence) => keywordRegex.test(sentence)) || fallback;
}

function pickDepartment(text) {
  if (/revenue|land acquisition|tax/i.test(text)) return "Revenue Department";
  if (/public works|infrastructure|roads?|bridges?/i.test(text)) return "Public Works Department";
  if (/police|prosecution|crime/i.test(text)) return "Home Department";
  return "Law Department";
}

function confidenceForMatch(base, text, keywordRegex) {
  const sentence = extractSentence(text, keywordRegex, text);
  const lengthBoost = sentence.length < 160 ? 4 : 0;
  return Math.min(97, base + lengthBoost);
}

function daysInText(text, fallback) {
  const match = text.match(/(?:within|in)\s+(\d{1,3})\s+days?/i);
  return match ? Number(match[1]) : fallback;
}

function buildAction({ action, deadlineDays, department, priority, confidence, sourceText, reason }) {
  const now = new Date();
  return {
    id: `act-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`,
    action,
    deadline: formatDate(addDays(now, deadlineDays)),
    department,
    priority,
    confidence,
    source_text: sourceText,
    status: "pending",
    reason,
  };
}

export function generateActionPlan(text) {
  const normalized = text.replace(/\s+/g, " ").trim();
  const lower = normalized.toLowerCase();
  const actions = [];
  const appealWindow = daysInText(normalized, 30);
  const complianceWindow = daysInText(normalized, 15);

  if (/petition dismissed/.test(lower)) {
    actions.push(
      buildAction({
        action: "No Action Required",
        deadlineDays: 1,
        department: "Law Department",
        priority: "Low",
        confidence: confidenceForMatch(95, normalized, /petition dismissed/i),
        sourceText: extractSentence(normalized, /petition dismissed/i, "Petition dismissed - no adverse direction found"),
        reason: "Dismissal language indicates no immediate compliance motion",
      }),
    );
  }

  if (/file appeal|prefer appeal|appeal/i.test(lower)) {
    actions.push(
      buildAction({
        action: "File Appeal",
        deadlineDays: appealWindow,
        department: pickDepartment(normalized),
        priority: "High",
        confidence: confidenceForMatch(88, normalized, /appeal/i),
        sourceText: extractSentence(normalized, /appeal/i, "Appeal recommended from operative directions"),
        reason: "Appeal keyword detected in the operative order",
      }),
    );
  }

  if (/within\s+\d+\s+days|compliance affidavit|file response|submit report|implement the order|comply/i.test(lower)) {
    actions.push(
      buildAction({
        action: "Submit Compliance Report",
        deadlineDays: complianceWindow,
        department: pickDepartment(normalized),
        priority: complianceWindow <= 7 ? "High" : "Medium",
        confidence: confidenceForMatch(86, normalized, /within\s+\d+\s+days|compliance affidavit|file response|submit report|implement the order|comply/i),
        sourceText: extractSentence(
          normalized,
          /within\s+\d+\s+days|compliance affidavit|file response|submit report|implement the order|comply/i,
          "Compliance direction detected in judgment text",
        ),
        reason: "The judgment contains a time-bound compliance instruction",
      }),
    );
  }

  if (/stay|interim order|temporary relief/i.test(lower)) {
    actions.push(
      buildAction({
        action: "Monitor Interim Relief",
        deadlineDays: 7,
        department: pickDepartment(normalized),
        priority: "Medium",
        confidence: confidenceForMatch(74, normalized, /stay|interim order|temporary relief/i),
        sourceText: extractSentence(normalized, /stay|interim order|temporary relief/i, "Interim order detected"),
        reason: "Interim relief requires monitoring before final action",
      }),
    );
  }

  if (actions.length === 0) {
    actions.push(
      buildAction({
        action: "Manual Legal Review",
        deadlineDays: 5,
        department: "Law Department",
        priority: "Medium",
        confidence: 67,
        sourceText: "No explicit directive found; routed for manual legal review",
        reason: "Fallback triggered because the judgment text had no clear action keyword",
      }),
    );
  }

  const summary = `AI simulation detected ${actions.length} action item${actions.length > 1 ? "s" : ""}. `
    + `Earliest deadline: ${actions[0].deadline}. `
    + `Priority profile: ${actions.some((item) => item.priority === "High") ? "High risk present" : "Standard review"}.`;

  return { actions, summary };
}

export function deadlineCountdown(deadline) {
  const now = new Date();
  const target = new Date(deadline);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}
