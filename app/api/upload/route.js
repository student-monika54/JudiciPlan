import fs from "fs/promises";
import path from "path";
import { createUploadRecord, uploadsDir } from "@/lib/db";

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || typeof file.arrayBuffer !== "function") {
      return Response.json({ error: "No PDF uploaded" }, { status: 400 });
    }

    const isPdf = file.type === "application/pdf" || file.name?.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      return Response.json({ error: "Only PDF files are supported" }, { status: 400 });
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9_.-]/g, "_");
    const fileId = `FILE-${Date.now()}`;
    const storedName = `${fileId}-${safeName}`;
    const storedPath = path.join(uploadsDir, storedName);
    const fileUrl = `/uploads/${storedName}`;

    const bytes = await file.arrayBuffer();
    await fs.writeFile(storedPath, Buffer.from(bytes));

    await createUploadRecord({
      fileId,
      originalName: file.name,
      storedPath,
      fileUrl,
      uploadedAt: new Date().toISOString(),
    });

    return Response.json({ fileId, fileUrl, fileName: file.name });
  } catch {
    return Response.json({ error: "Upload failed" }, { status: 500 });
  }
}
