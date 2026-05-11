import React, { useCallback, useState, useRef } from 'react';
import { UploadCloud, File, X, Loader2 } from 'lucide-react';
import { extractTextFromFile } from '../utils/pdfParser';
import toast from 'react-hot-toast';

const FileUpload = ({ onFilesProcessed, multiple = false }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const fileInputRef = useRef(null);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const processFiles = async (files) => {
    if (files.length === 0) return;

    setIsProcessing(true);
    const validFiles = Array.from(files).filter(f =>
      f.type === 'application/pdf' ||
      f.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      f.type === 'application/msword' ||
      f.name.endsWith('.pdf') || f.name.endsWith('.docx') || f.name.endsWith('.doc')
    );

    if (validFiles.length !== files.length) {
      toast.error('Some files were ignored. Only PDF, DOC, and DOCX are allowed.');
    }

    if (!multiple && validFiles.length > 1) {
      toast.error('Only one file allowed. Using the first one.');
      validFiles.splice(1);
    }

    const newFiles = [];
    for (const file of validFiles) {
      try {
        const text = await extractTextFromFile(file);
        newFiles.push({
          id: Math.random().toString(36).substring(7),
          file,
          name: file.name,
          size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
          text
        });
      } catch (error) {
        toast.error(`Failed to parse ${file.name}`);
      }
    }

    const updatedFiles = multiple ? [...selectedFiles, ...newFiles] : newFiles;
    setSelectedFiles(updatedFiles);
    setIsProcessing(false);
    onFilesProcessed(updatedFiles);
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    processFiles(e.dataTransfer.files);
  }, [multiple, selectedFiles]);

  const handleFileInput = (e) => {
    processFiles(e.target.files);
    e.target.value = null; // reset
  };

  const removeFile = (id) => {
    const updated = selectedFiles.filter(f => f.id !== id);
    setSelectedFiles(updated);
    onFilesProcessed(updated);
  };

  return (
    <div className="w-full">
      <div
        className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all ${
          isDragging ? 'border-primary-500 bg-primary-50' : 'border-gray-300 hover:border-primary-400 bg-white'
        } ${isProcessing ? 'opacity-70 pointer-events-none' : 'cursor-pointer'}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          multiple={multiple}
          onChange={handleFileInput}
        />

        {isProcessing ? (
          <div className="flex flex-col items-center justify-center space-y-3">
            <Loader2 className="w-10 h-10 text-primary-500 animate-spin" />
            <p className="text-gray-600 font-medium">Parsing document(s)...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center space-y-4">
            <div className="w-16 h-16 bg-primary-50 rounded-full flex items-center justify-center text-primary-500">
              <UploadCloud className="w-8 h-8" />
            </div>
            <div>
              <p className="text-lg font-semibold text-gray-800">
                Drag & drop your CV{multiple ? 's' : ''} here or click to browse
              </p>
              <p className="text-sm text-gray-500 mt-1">Supports PDF, DOC, DOCX</p>
            </div>
          </div>
        )}
      </div>

      {selectedFiles.length > 0 && (
        <div className="mt-4 space-y-2">
          <p className="text-sm font-medium text-gray-700">Selected Files:</p>
          {selectedFiles.map(file => (
            <div key={file.id} className="flex items-center justify-between p-3 bg-white border border-gray-200 rounded-lg shadow-sm">
              <div className="flex items-center space-x-3 overflow-hidden">
                <File className="w-5 h-5 text-gray-400 flex-shrink-0" />
                <div className="truncate">
                  <p className="text-sm font-medium text-gray-700 truncate">{file.name}</p>
                  <p className="text-xs text-gray-500">{file.size}</p>
                </div>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); removeFile(file.id); }}
                className="p-1 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FileUpload;