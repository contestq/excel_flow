import React, { useRef, useState } from 'react';
import { UploadCloud, FileSpreadsheet, AlertCircle } from 'lucide-react';

interface EmptyStateProps {
  onFileUpload: (file: File) => void;
  isProcessing: boolean;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ onFileUpload, isProcessing }) => {
  const inputRef = useRef<HTMLInputElement>(null);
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

  const validateAndUpload = (file: File) => {
    const validTypes = [
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/csv'
    ];
    
    // Check extension as fallback because mime types can be tricky on some OS
    const validExtensions = ['.xls', '.xlsx', '.csv'];
    const hasValidExtension = validExtensions.some(ext => file.name.toLowerCase().endsWith(ext));

    if (validTypes.includes(file.type) || hasValidExtension) {
      setError(null);
      onFileUpload(file);
    } else {
      setError("Please upload a valid Excel (.xls, .xlsx) or CSV file.");
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndUpload(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      validateAndUpload(e.target.files[0]);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full p-8 animate-fade-in">
      <div 
        className={`
          relative flex flex-col items-center justify-center w-full max-w-xl p-12 
          border-2 border-dashed rounded-2xl transition-all duration-300 ease-in-out
          ${dragActive 
            ? "border-indigo-500 bg-indigo-50 scale-[1.02]" 
            : "border-gray-300 bg-white hover:border-gray-400 hover:bg-gray-50/50"
          }
        `}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <div className="p-4 bg-indigo-100 rounded-full mb-6 text-indigo-600">
            <FileSpreadsheet size={48} strokeWidth={1.5} />
        </div>
        
        <h3 className="text-2xl font-bold text-gray-900 mb-2">Upload your Excel File</h3>
        <p className="text-gray-500 text-center mb-8 max-w-sm">
          Drag and drop your .xls or .xlsx file here, or click the button below to browse.
        </p>

        <input
          ref={inputRef}
          type="file"
          className="hidden"
          accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
          onChange={handleChange}
          onClick={(e) => { (e.target as HTMLInputElement).value = '' }}
        />

        <button
          onClick={() => inputRef.current?.click()}
          disabled={isProcessing}
          className={`
            flex items-center gap-2 px-6 py-3 text-white bg-indigo-600 rounded-lg shadow-md 
            hover:bg-indigo-700 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2
            ${isProcessing ? "opacity-75 cursor-wait" : ""}
          `}
        >
          {isProcessing ? (
             <span className="flex items-center gap-2">
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
             </span>
          ) : (
            <>
              <UploadCloud size={20} />
              <span>Select File</span>
            </>
          )}
        </button>

        {error && (
          <div className="mt-6 flex items-center gap-2 text-red-600 bg-red-50 px-4 py-2 rounded-lg border border-red-100">
            <AlertCircle size={16} />
            <span className="text-sm font-medium">{error}</span>
          </div>
        )}
      </div>
    </div>
  );
};