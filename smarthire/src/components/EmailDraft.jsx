import React, { useState } from 'react';
import { Copy, Download, CheckCircle2 } from 'lucide-react';

const EmailDraft = ({ draftText, title, onChange }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(draftText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([draftText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.toLowerCase().replace(/\s+/g, '-')}-email.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-full">
      <div className="px-4 py-3 border-b border-gray-100 flex justify-between items-center bg-gray-50">
        <h3 className="font-medium text-gray-800">{title}</h3>
        <div className="flex gap-2">
          <button
            onClick={handleCopy}
            className="p-1.5 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded transition-colors"
            title="Copy to clipboard"
          >
            {copied ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
          </button>
          <button
            onClick={handleDownload}
            className="p-1.5 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded transition-colors"
            title="Download as TXT"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>
      <div className="p-4 flex-grow">
        <textarea
          value={draftText}
          onChange={(e) => onChange(e.target.value)}
          className="w-full h-full min-h-[300px] p-0 border-none resize-none focus:ring-0 text-sm text-gray-700 bg-transparent"
          placeholder="Draft will appear here..."
        />
      </div>
    </div>
  );
};

export default EmailDraft;