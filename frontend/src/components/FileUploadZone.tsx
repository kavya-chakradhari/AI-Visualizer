import React, { useState, useRef } from "react";
import {
  UploadCloud,
  FileSpreadsheet,
  AlertCircle,
  Loader2,
  X,
} from "lucide-react";
import { uploadDataset } from "../api/datasets.js";
import type { DatasetUploadResponse } from "../types/index.js";

interface FileUploadZoneProps {
  onUploadSuccess: (data: DatasetUploadResponse) => void;
}

export const FileUploadZone: React.FC<FileUploadZoneProps> = ({ onUploadSuccess }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStage, setUploadStage] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = async (file: File) => {
    setErrorMessage(null);

    const ext = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
    if (ext !== ".csv" && ext !== ".xlsx") {
      setErrorMessage(`Invalid file format '${ext}'. Please upload a valid .csv or .xlsx file.`);
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      setErrorMessage(
        `File is ${(file.size / (1024 * 1024)).toFixed(1)}MB, which exceeds the 25MB maximum limit.`
      );
      return;
    }

    if (file.size === 0) {
      setErrorMessage("The selected file is empty (0 bytes). Please upload a file with data.");
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    setUploadStage("Uploading file stream...");

    try {
      const response = await uploadDataset(file, undefined, (percent) => {
        setUploadProgress(percent);
        if (percent === 100) {
          setUploadStage("Validating file signature & profiling columns...");
        }
      });

      setUploadProgress(100);
      setUploadStage("Complete!");
      onUploadSuccess(response);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to upload and parse dataset.";
      setErrorMessage(msg);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto space-y-5">
      {/* Upload Box (CSV/XLSX only) */}
      <div
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={() => !isUploading && fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-2xl p-8 sm:p-12 text-center cursor-pointer transition-all duration-300 ${
          isDragging
            ? "border-app-primary bg-app-primary/10 shadow-lg shadow-brand-500/10 scale-[1.01]"
            : "border-app-border bg-app-surface/60 hover:bg-app-surface/90"
        } ${isUploading ? "pointer-events-none opacity-80" : ""}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.xlsx"
          onChange={handleFileChange}
          className="hidden"
          disabled={isUploading}
        />

        <div className="flex flex-col items-center justify-center space-y-4">
          <div
            className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-transform ${
              isDragging ? "bg-app-primary text-white scale-110" : "bg-app-surface text-app-primary"
            }`}
          >
            {isUploading ? (
              <Loader2 className="w-8 h-8 animate-spin text-app-primary" />
            ) : (
              <UploadCloud className="w-8 h-8" />
            )}
          </div>

          <div className="space-y-1">
            <h3 className="text-lg sm:text-xl font-semibold text-app-text">
              {isUploading ? "Ingesting & Profiling Dataset" : "Drag & drop your CSV or Excel file here"}
            </h3>
            <p className="text-sm text-app-muted">
              {isUploading
                ? uploadStage
                : "Supports .csv and .xlsx spreadsheets up to 25 MB with automatic schema profiling"}
            </p>
          </div>

          {!isUploading && (
            <div className="pt-2">
              <button
                type="button"
                className="px-5 py-2.5 rounded-xl bg-app-primary hover:brightness-110 text-white font-medium text-sm transition-colors shadow-md"
              >
                Browse Files
              </button>
            </div>
          )}

          {/* Progress Bar */}
          {isUploading && (
            <div className="w-full max-w-md pt-4 space-y-2">
              <div className="flex justify-between text-xs text-app-muted font-mono">
                <span>{uploadStage}</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="h-2 w-full bg-app-surface rounded-full overflow-hidden">
                <div
                  className="h-full bg-app-primary transition-all duration-300 rounded-full"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex items-center space-x-4 pt-2 text-xs text-app-muted">
            <span className="flex items-center gap-1">
              <FileSpreadsheet className="w-3.5 h-3.5" /> CSV / XLSX
            </span>
            <span>•</span>
            <span>Max 25 MB</span>
            <span>•</span>
            <span>Strict File Signature Check</span>
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {errorMessage && (
        <div className="flex items-start justify-between p-4 rounded-xl bg-red-950/60 border border-red-500/30 text-red-200 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-red-300">Data Ingestion Error</p>
              <p className="text-sm text-red-200 mt-0.5">{errorMessage}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="text-red-400 hover:text-red-200 p-1"
            aria-label="Dismiss error"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
