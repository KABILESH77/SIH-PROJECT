import React, { useRef, useState } from 'react';
import { UploadCloud, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { AppStatus, UploadedFile } from '../types';

interface UploadZoneProps {
  onFileSelect: (file: UploadedFile) => void;
  status: AppStatus;
}

export const UploadZone: React.FC<UploadZoneProps> = ({ onFileSelect, status }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = (file: File) => {
    setError(null);
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
      setError("Please upload a valid image file (JPG, PNG).");
      return;
    }

    // Validate size (max 10MB approx)
    if (file.size > 10 * 1024 * 1024) {
      setError("File size is too large. Please upload an image under 10MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      onFileSelect({
        file,
        previewUrl: URL.createObjectURL(file),
        base64: result,
        mimeType: file.type
      });
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="w-full">
      <div 
        className={`
          relative border-2 border-dashed rounded-xl p-8 transition-all duration-200 ease-in-out text-center cursor-pointer
          ${dragActive ? 'border-indigo-500 bg-indigo-50' : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50'}
          ${status === AppStatus.PROCESSING ? 'opacity-50 pointer-events-none' : ''}
        `}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={onButtonClick}
      >
        <input 
          ref={fileInputRef}
          type="file" 
          className="hidden" 
          accept="image/png, image/jpeg, image/jpg, image/webp"
          onChange={handleChange}
        />
        
        <div className="flex flex-col items-center justify-center gap-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 mb-2">
            <UploadCloud className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900">
            Upload rough sketch
          </h3>
          <p className="text-sm text-slate-500 max-w-xs">
            Drag and drop your hand-drawn Kolam here, or click to browse.
          </p>
          <div className="flex items-center gap-2 mt-2">
            <span className="px-2 py-1 rounded bg-slate-200 text-xs font-medium text-slate-600">JPG</span>
            <span className="px-2 py-1 rounded bg-slate-200 text-xs font-medium text-slate-600">PNG</span>
            <span className="px-2 py-1 rounded bg-slate-200 text-xs font-medium text-slate-600">WEBP</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-3 flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-lg text-sm animate-fadeIn">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {error}
        </div>
      )}
    </div>
  );
};