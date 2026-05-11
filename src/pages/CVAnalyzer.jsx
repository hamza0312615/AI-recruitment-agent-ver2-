import React, { useState } from 'react';
import FileUpload from '../components/FileUpload';
import ScoreCard from '../components/ScoreCard';
import { analyzeCV } from '../utils/gemini';
import toast from 'react-hot-toast';
import { RefreshCw, Play } from 'lucide-react';

const CVAnalyzer = () => {
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState(null);

  const handleFilesProcessed = (files) => {
    if (files.length > 0) {
      setFile(files[0]);
      setResult(null);
    } else {
      setFile(null);
    }
  };

  const handleAnalyze = async () => {
    if (!file) {
      toast.error('Please upload a CV first.');
      return;
    }
    if (!jobDescription.trim()) {
      toast.error('Please enter a Job Description.');
      return;
    }

    setIsAnalyzing(true);
    try {
      const analysis = await analyzeCV(file.text, jobDescription);
      setResult(analysis);
      toast.success('CV analyzed successfully!');
    } catch (error) {
      toast.error(error.message || 'Failed to analyze CV.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setJobDescription('');
    setResult(null);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">CV Analyzer</h1>
          <p className="text-gray-500 mt-1">Upload a single CV and compare it against a Job Description.</p>
        </div>
        <button
          onClick={handleReset}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md hover:bg-gray-100 transition"
        >
          <RefreshCw className="w-4 h-4" /> Clear / Reset
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h2 className="text-sm font-semibold text-gray-800 mb-4 uppercase tracking-wide">1. Upload CV</h2>
            <FileUpload onFilesProcessed={handleFilesProcessed} multiple={false} />
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h2 className="text-sm font-semibold text-gray-800 mb-4 uppercase tracking-wide">2. Job Description</h2>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste or type the job description here..."
              className="w-full h-48 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
            />
          </div>

          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing || !file || !jobDescription.trim()}
            className="w-full flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-medium py-3 px-6 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          >
            {isAnalyzing ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" /> Analyzing...
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-current" /> Analyze CV
              </>
            )}
          </button>
        </div>

        <div>
          {result ? (
            <ScoreCard analysis={result} />
          ) : (
            <div className="bg-gray-50 rounded-xl border border-gray-200 border-dashed h-full min-h-[400px] flex items-center justify-center text-gray-400">
              <p>Analysis results will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CVAnalyzer;