"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, FileText, X, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function UploadPage() {
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const router = useRouter();

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === "application/pdf") {
      setFile(selectedFile);
    } else {
      toast.error("Please upload a valid PDF file.");
    }
  };

  const handleProcess = async () => {
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      // 1. Upload the file
      const uploadRes = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const uploadData = await uploadRes.json();

      if (uploadData.success) {
        // 2. Redirect to processing page with the file path
        router.push(`/processing?path=${encodeURIComponent(uploadData.filePath)}&url=${encodeURIComponent(uploadData.fileUrl)}`);
      } else {
        toast.error(uploadData.error || "Upload failed");
      }
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("An error occurred during upload");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-[#1A365D]">Upload Court Judgment</h1>
        <p className="text-slate-600 mt-2">Securely upload official judgment PDFs for AI-assisted processing.</p>
      </div>

      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="p-8">
          {!file ? (
            <div 
              className="border-2 border-dashed border-slate-300 rounded-xl p-12 text-center hover:border-blue-400 hover:bg-blue-50 transition-all cursor-pointer"
              onClick={() => document.getElementById('file-upload').click()}
            >
              <input 
                id="file-upload" 
                type="file" 
                className="hidden" 
                accept=".pdf" 
                onChange={handleFileChange} 
              />
              <div className="bg-blue-100 p-4 rounded-full inline-block mb-4">
                <Upload className="w-10 h-10 text-blue-600" />
              </div>
              <h2 className="text-xl font-semibold text-slate-800">Drag and drop judgment files</h2>
              <p className="text-slate-500 mt-1">Supported format: PDF only (Maximum size: 50MB)</p>
              <button className="mt-6 bg-[#1A365D] text-white px-6 py-2 rounded-lg font-medium">
                Select File from Computer
              </button>
            </div>
          ) : (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="bg-red-100 p-3 rounded-lg">
                    <FileText className="w-8 h-8 text-red-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-800 break-all">{file.name}</h3>
                    <p className="text-slate-500 text-sm">{(file.size / 1024 / 1024).toFixed(2)} MB • Ready to process</p>
                  </div>
                </div>
                <button 
                  onClick={() => setFile(null)}
                  className="p-2 hover:bg-slate-200 rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-slate-500" />
                </button>
              </div>
            </div>
          )}

          <div className="mt-8 flex justify-end">
            <button
              onClick={handleProcess}
              disabled={!file || isUploading}
              className={`px-8 py-3 rounded-lg font-bold shadow-md transition-all flex items-center space-x-2 ${
                !file || isUploading 
                  ? 'bg-slate-300 text-slate-500 cursor-not-allowed' 
                  : 'bg-[#1A365D] hover:bg-[#2A4A7F] text-white'
              }`}
            >
              {isUploading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                  <span>Uploading...</span>
                </>
              ) : (
                <span>Process Judgment</span>
              )}
            </button>
          </div>
        </div>

        <div className="bg-blue-900 text-white p-6">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-6 h-6 text-amber-400 shrink-0 mt-1" />
            <div>
              <h4 className="font-bold text-lg mb-1">Processing Guidelines</h4>
              <ul className="text-blue-100 text-sm space-y-2 list-disc pl-4">
                <li>Ensure the PDF is a direct export or high-quality scan with OCR.</li>
                <li>Redact highly sensitive personal data if not required for implementation.</li>
                <li>System processes judgments from all state and federal jurisdictions.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
