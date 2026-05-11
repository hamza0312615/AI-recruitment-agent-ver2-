import React, { useState, useMemo } from 'react';
import FileUpload from '../components/FileUpload';
import { bulkAnalyzeCVs } from '../utils/gemini';
import toast from 'react-hot-toast';
import { RefreshCw, Play, Filter, CheckCircle2, UserX } from 'lucide-react';

const Shortlisting = () => {
  const [files, setFiles] = useState([]);
  const [jobDescription, setJobDescription] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState([]);
  const [filter, setFilter] = useState('all'); // all, shortlisted, rejected

  const handleFilesProcessed = (selectedFiles) => {
    setFiles(selectedFiles);
    // Reset results if files change (simplistic approach)
    if (selectedFiles.length === 0) setResults([]);
  };

  const handleAnalyze = async () => {
    if (files.length === 0) {
      toast.error('Please upload at least one CV.');
      return;
    }
    if (!jobDescription.trim()) {
      toast.error('Please enter a Job Description.');
      return;
    }

    setIsAnalyzing(true);
    setResults([]);
    try {
      // Create a copy to track progress
      const analyzed = await bulkAnalyzeCVs(files, jobDescription);

      // Sort by match score descending
      const sorted = analyzed.sort((a, b) => {
        const scoreA = a.analysis?.matchScore || 0;
        const scoreB = b.analysis?.matchScore || 0;
        return scoreB - scoreA;
      });

      setResults(sorted);
      toast.success(`Analyzed ${sorted.length} CVs.`);
    } catch (error) {
      toast.error('Failed to complete bulk analysis.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setFiles([]);
    setJobDescription('');
    setResults([]);
    setFilter('all');
  };

  const filteredResults = useMemo(() => {
    if (filter === 'all') return results;
    if (filter === 'shortlisted') return results.filter(r => r.analysis?.matchScore >= 70);
    if (filter === 'rejected') return results.filter(r => r.analysis?.matchScore < 70);
    return results;
  }, [results, filter]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Auto Shortlisting</h1>
          <p className="text-gray-500 mt-1">Bulk upload CVs to rank them against a Job Description.</p>
        </div>
        <button onClick={handleReset} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md hover:bg-gray-100 transition">
          <RefreshCw className="w-4 h-4" /> Clear / Reset
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h2 className="text-sm font-semibold text-gray-800 mb-4 uppercase tracking-wide">1. Bulk Upload CVs</h2>
            <FileUpload onFilesProcessed={handleFilesProcessed} multiple={true} />
            <p className="text-xs text-gray-500 mt-2 text-center">{files.length} file(s) selected</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h2 className="text-sm font-semibold text-gray-800 mb-4 uppercase tracking-wide">2. Job Description</h2>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste job description here..."
              className="w-full h-32 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
            />
          </div>

          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing || files.length === 0 || !jobDescription.trim()}
            className="w-full flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-medium py-3 px-6 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          >
            {isAnalyzing ? (
              <><RefreshCw className="w-5 h-5 animate-spin" /> Processing {files.length} CVs...</>
            ) : (
              <><Play className="w-5 h-5 fill-current" /> Analyze & Rank</>
            )}
          </button>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 h-full flex flex-col">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50 rounded-t-xl">
              <h2 className="font-semibold text-gray-800">Leaderboard</h2>
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-400" />
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="text-sm border-gray-300 rounded-md py-1 pl-2 pr-8 focus:ring-primary-500 focus:border-primary-500"
                >
                  <option value="all">All Candidates</option>
                  <option value="shortlisted">Shortlisted (≥70%)</option>
                  <option value="rejected">Rejected (&lt;70%)</option>
                </select>
                <button
                  onClick={() => toast.success('Shortlisted candidates notified!')}
                  disabled={results.length === 0}
                  className="ml-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium py-1.5 px-3 rounded-md transition-colors disabled:opacity-50"
                >
                  Shortlist Top (≥70%)
                </button>
              </div>
            </div>

            <div className="flex-grow overflow-auto p-0">
              {results.length === 0 ? (
                <div className="h-full min-h-[300px] flex items-center justify-center text-gray-400">
                  {isAnalyzing ? "Analyzing CVs... Please wait." : "Run analysis to see rankings here."}
                </div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-100 text-xs uppercase tracking-wider text-gray-500 bg-white">
                      <th className="px-6 py-4 font-medium">Rank</th>
                      <th className="px-6 py-4 font-medium">Candidate</th>
                      <th className="px-6 py-4 font-medium">Match</th>
                      <th className="px-6 py-4 font-medium hidden md:table-cell">Top Skills</th>
                      <th className="px-6 py-4 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredResults.map((result, idx) => {
                      const score = result.analysis?.matchScore || 0;
                      let badgeColor = 'bg-red-100 text-red-700';
                      if (score >= 70) badgeColor = 'bg-green-100 text-green-700';
                      else if (score >= 40) badgeColor = 'bg-yellow-100 text-yellow-700';

                      return (
                        <tr key={idx} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4">
                            <span className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-sm font-semibold text-gray-600">
                              {idx + 1}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="font-medium text-gray-900">{result.analysis?.name || result.name}</div>
                            <div className="text-xs text-gray-500">{result.analysis?.experience || 'Unknown Exp'}</div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${badgeColor}`}>
                              {score}%
                            </span>
                          </td>
                          <td className="px-6 py-4 hidden md:table-cell">
                            <div className="flex flex-wrap gap-1 max-w-[200px]">
                              {result.analysis?.skills?.slice(0, 3).map((skill, sIdx) => (
                                <span key={sIdx} className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded truncate max-w-[80px]">
                                  {skill}
                                </span>
                              ))}
                              {(result.analysis?.skills?.length || 0) > 3 && <span className="text-[10px] text-gray-400">+{result.analysis.skills.length - 3}</span>}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button className="text-primary-600 hover:text-primary-800 text-sm font-medium">View</button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Shortlisting;