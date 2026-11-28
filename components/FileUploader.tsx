"use client";

import { useState, useRef } from "react";
import { UploadCloud, FileText, X, AlertCircle } from "lucide-react";

interface FileUploaderProps {
  onFileSelect: (fileData: { fileName: string; fileData: string; fileSize: number } | null) => void;
  maxSizeMB?: number;
}

export default function FileUploader({ onFileSelect, maxSizeMB = 5 }: FileUploaderProps) {
  const [file, setFile] = useState<{ fileName: string; fileSize: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    const maxBytes = maxSizeMB * 1024 * 1024;
    if (selectedFile.size > maxBytes) {
      setError(`File size exceeds ${maxSizeMB}MB limit.`);
      return;
    }

    setLoading(true);
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      const fileInfo = {
        fileName: selectedFile.name,
        fileData: base64,
        fileSize: selectedFile.size,
      };
      setFile({ fileName: selectedFile.name, fileSize: selectedFile.size });
      onFileSelect(fileInfo);
      setLoading(false);
    };
    reader.onerror = () => {
      setError("Failed to read the file.");
      setLoading(false);
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleClear = () => {
    setFile(null);
    setError(null);
    onFileSelect(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <div className="w-full">
      <input
        ref={inputRef}
        type="file"
        onChange={handleFileChange}
        className="hidden"
        accept=".pdf,.docx,.zip,.tar.gz,.txt,.png,.jpg,.jpeg"
      />

      {!file ? (
        <div
          onClick={() => inputRef.current?.click()}
          className="cursor-pointer border-2 border-dashed border-white/10 hover:border-indigo-500/50 hover:bg-zinc-900/40 transition rounded-xl p-6 text-center flex flex-col items-center justify-center bg-zinc-950/40"
        >
          <div className="p-2 rounded-lg bg-zinc-900 border border-white/[0.08] text-indigo-400 mb-2">
            <UploadCloud className="h-5 w-5" />
          </div>
          <p className="text-xs font-medium text-zinc-200">
            {loading ? "Processing file..." : "Click or drag document to attach"}
          </p>
          <p className="text-[10px] font-mono text-zinc-400 mt-1">
            Supported: PDF, DOCX, ZIP, PNG (Max {maxSizeMB}MB)
          </p>
        </div>
      ) : (
        <div className="flex items-center justify-between p-3 bg-zinc-900 border border-white/[0.08] rounded-xl">
          <div className="flex items-center space-x-2.5">
            <div className="p-1.5 bg-zinc-800 rounded-md text-indigo-400">
              <FileText className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-medium text-zinc-200 line-clamp-1">{file.fileName}</p>
              <p className="text-[10px] font-mono text-zinc-400">{formatBytes(file.fileSize)} • Ready</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClear}
            className="p-1 text-zinc-400 hover:text-rose-400 rounded-md hover:bg-zinc-800 transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-center space-x-1.5 text-rose-400 text-xs mt-2">
          <AlertCircle className="h-3.5 w-3.5" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
