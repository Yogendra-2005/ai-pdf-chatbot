import React, { useState } from 'react';
import { UploadCloud, File as FileIcon, CheckCircle, AlertCircle } from 'lucide-react';
import axios from 'axios';
const API_URL = import.meta.env.VITE_BACKEND_URL;


export default function PDFUploader({ onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [status, setStatus] = useState(null); // 'success' | 'error'
  const [errorMessage, setErrorMessage] = useState('Upload failed. Make sure it\'s a valid PDF.');

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragging(true);
    } else if (e.type === 'dragleave') {
      setIsDragging(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelection(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelection(e.target.files[0]);
    }
  };

  const handleFileSelection = (selectedFile) => {
    const isPDF = selectedFile.type === 'application/pdf' || selectedFile.name.toLowerCase().endsWith('.pdf');
    if (!isPDF) {
      setStatus('error');
      return;
    }
    setFile(selectedFile);
    setStatus(null);
  };

  const handleUpload = async () => {
    if (!file) return;
    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const response = await axios.post(`${API_URL}/api/pdf/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setStatus('success');
      if(onUploadSuccess) onUploadSuccess(response.data);
    } catch (error) {
      console.error(error);
      const detail = error.response?.data?.detail || error.message || 'Upload failed. Make sure it\'s a valid PDF.';
      setErrorMessage(detail);
      setStatus('error');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="w-full">
      <div
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
          isDragging ? 'border-primary-500 bg-primary-50' : 'border-slate-300 hover:border-primary-400 bg-slate-50'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <UploadCloud className="mx-auto h-12 w-12 text-slate-400 mb-4" />
        <p className="text-xs text-slate-500 mb-4">
          Only text-based PDFs are supported. Scanned/image PDFs may not work.
          </p>
        <label className="cursor-pointer bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-4 rounded-lg inline-block transition-colors shadow-sm hover:shadow">
          Browse Files
          <input type="file" className="hidden" accept=".pdf" onChange={handleFileChange} />
        </label>
        
        {file && (
          <div className="mt-6 flex items-center justify-between p-3 bg-white rounded-lg border border-slate-200 shadow-sm">
            <div className="flex items-center space-x-3 overflow-hidden">
              <FileIcon className="h-6 w-6 text-primary-500 flex-shrink-0" />
              <span className="text-sm font-medium text-slate-700 truncate">{file.name}</span>
            </div>
            <button 
              onClick={handleUpload}
              disabled={isUploading}
              className={`ml-4 px-3 py-1 rounded text-sm font-medium text-white transition-colors ${
                isUploading ? 'bg-slate-400 cursor-not-allowed' : 'bg-slate-900 hover:bg-slate-800 shadow-sm'
              }`}
            >
              {isUploading ? 'Uploading...' : 'Upload'}
            </button>
          </div>
        )}
        
        {status === 'success' && (
          <div className="mt-4 flex items-center justify-center text-green-600 space-x-2">
            <CheckCircle className="h-5 w-5" />
            <span className="text-sm font-medium">Ready for questions!</span>
          </div>
        )}
        {status === 'error' && (
          <div className="mt-4 flex items-start justify-center text-red-600 space-x-2">
            <AlertCircle className="h-5 w-5 flex-shrink-0 mt-0.5" />
            <span className="text-sm font-medium">{errorMessage}</span>
          </div>
        )}
      </div>
    </div>
  );
}
