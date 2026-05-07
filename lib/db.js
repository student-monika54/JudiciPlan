import fs from "fs/promises";
import path from "path";

const dataDir = path.join(process.cwd(), "data");
const dataFile = path.join(dataDir, "store.json");
export const uploadsDir = path.join(process.cwd(), "uploads");

const initialData = { files: [], cases: [] };

async function ensureStorage() {
  await fs.mkdir(dataDir, { recursive: true });
  await fs.mkdir(uploadsDir, { recursive: true });
  try {
    await fs.access(dataFile);
  } catch {
    await fs.writeFile(dataFile, JSON.stringify(initialData, null, 2), "utf-8");
  }
}

export async function readDB() {
  await ensureStorage();
  const raw = await fs.readFile(dataFile, "utf-8");
  return JSON.parse(raw);
}

export async function writeDB(data) {
  await ensureStorage();
  await fs.writeFile(dataFile, JSON.stringify(data, null, 2), "utf-8");
}

export async function createUploadRecord(upload) {
  const db = await readDB();
  db.files.push(upload);
  await writeDB(db);
  return upload;
}

export async function getUpload(fileId) {
  const db = await readDB();
  return db.files.find((item) => item.fileId === fileId) || null;
}

export async function upsertCase(caseRecord) {
  const db = await readDB();
  const index = db.cases.findIndex((item) => item.id === caseRecord.id);
  if (index >= 0) {
    db.cases[index] = { ...db.cases[index], ...caseRecord };
  } else {
    db.cases.push(caseRecord);
  }
  await writeDB(db);
  return caseRecord;
}

export async function getCase(caseId) {
  const db = await readDB();
  return db.cases.find((item) => item.id === caseId) || null;
}

export async function getCaseByFileId(fileId) {
  const db = await readDB();
  return db.cases.find((item) => item.fileId === fileId) || null;
}

export async function getApprovedCases() {
  const db = await readDB();
  return db.cases.filter((item) => item.verificationStatus === "approved");
}
