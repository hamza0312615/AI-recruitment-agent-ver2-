import { useState } from 'react';
import FileUpload from '../components/FileUpload';
import { generateInterviewQuestions } from '../utils/gemini';
import toast from 'react-hot-toast';
import { RefreshCw, Zap, Copy, Download, ChevronDown, ChevronUp } from 'lucide-react';

const AccordionSection = ({ title, qList, sectionKey, expandedSection, setExpandedSection }) => {
  const isOpen = expandedSection === sectionKey;
  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden bg-white">
      <button
        onClick={() => setExpandedSection(isOpen ? null : sectionKey)}
        className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
      >
        <h3 className="font-semibold text-gray-800 capitalize">{title} ({qList?.length || 0})</h3>
        {isOpen ? <ChevronUp className="w-5 h-5 text-gray-500" /> : <ChevronDown className="w-5 h-5 text-gray-500" />}
      </button>
      {isOpen && (
        <div className="p-4 border-t border-gray-200">
          <ul className="space-y-3">
            {qList?.map((q, idx) => (
              <li key={idx} className="flex gap-3 text-sm text-gray-700 bg-white p-3 rounded-md border border-gray-100 shadow-sm">
                <span className="font-bold text-primary-500">{idx + 1}.</span>
                <span>{q}</span>
              </li>
            ))}
            {(!qList || qList.length === 0) && <p className="text-gray-400 text-sm italic">No questions generated for this section.</p>}
          </ul>
        </div>
      )}
    </div>
  );
};

const InterviewQuestions = () => {
  const [file, setFile] = useState(null);
  const [jobRole, setJobRole] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [questions, setQuestions] = useState(null);
  const [expandedSection, setExpandedSection] = useState('technical');

  const handleFilesProcessed = (files) => {
    if (files.length > 0) {
      setFile(files[0]);
      setQuestions(null);
    } else {
      setFile(null);
    }
  };

  const handleGenerate = async () => {
    if (!file) {
      toast.error('Please upload a CV first.');
      return;
    }
    if (!jobRole.trim()) {
      toast.error('Please enter the Job Role.');
      return;
    }

    setIsGenerating(true);
    try {
      const q = await generateInterviewQuestions(file.text, jobRole);
      setQuestions(q);
      setExpandedSection('technical');
      toast.success('Questions generated successfully!');
    } catch (error) {
      console.error(error);
      toast.error('Failed to generate questions.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setJobRole('');
    setQuestions(null);
  };

  const handleCopyAll = () => {
    if (!questions) return;
    const text = `Technical Questions:\n${questions.technical?.join('\n')}\n\nBehavioral Questions:\n${questions.behavioral?.join('\n')}\n\nSituational Questions:\n${questions.situational?.join('\n')}`;
    navigator.clipboard.writeText(text);
    toast.success('Copied all questions to clipboard');
  };

  const handleDownload = () => {
    if (!questions) return;
    const text = `Interview Questions for ${jobRole}\n\nTechnical Questions:\n${questions.technical?.map((q, i) => `${i+1}. ${q}`).join('\n')}\n\nBehavioral Questions:\n${questions.behavioral?.map((q, i) => `${i+1}. ${q}`).join('\n')}\n\nSituational Questions:\n${questions.situational?.map((q, i) => `${i+1}. ${q}`).join('\n')}`;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `interview-questions-${jobRole.replace(/\s+/g, '-').toLowerCase()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Interview Question Generator</h1>
          <p className="text-gray-500 mt-1">Generate personalized questions based on a candidate's CV and the role.</p>
        </div>
        <button onClick={handleReset} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md hover:bg-gray-100 transition">
          <RefreshCw className="w-4 h-4" /> Clear / Reset
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h2 className="text-sm font-semibold text-gray-800 mb-4 uppercase tracking-wide">1. Target Role</h2>
            <input
              type="text"
              value={jobRole}
              onChange={(e) => setJobRole(e.target.value)}
              placeholder="e.g. Senior Frontend Developer"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
            />
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h2 className="text-sm font-semibold text-gray-800 mb-4 uppercase tracking-wide">2. Upload CV</h2>
            <FileUpload onFilesProcessed={handleFilesProcessed} multiple={false} />
          </div>

          <button
            onClick={handleGenerate}
            disabled={isGenerating || !file || !jobRole.trim()}
            className="w-full flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-medium py-3 px-6 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          >
            {isGenerating ? (
              <><RefreshCw className="w-5 h-5 animate-spin" /> Generating...</>
            ) : (
              <><Zap className="w-5 h-5" /> Generate 10 Questions</>
            )}
          </button>
        </div>

        <div className="lg:col-span-7">
          {questions ? (
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 h-full flex flex-col">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-900">Generated Questions</h2>
                <div className="flex gap-2">
                  <button onClick={handleCopyAll} className="flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-primary-600 bg-gray-100 hover:bg-primary-50 px-3 py-1.5 rounded-md transition-colors">
                    <Copy className="w-4 h-4" /> Copy All
                  </button>
                  <button onClick={handleDownload} className="flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-primary-600 bg-gray-100 hover:bg-primary-50 px-3 py-1.5 rounded-md transition-colors">
                    <Download className="w-4 h-4" /> Save TXT
                  </button>
                </div>
              </div>

              <div className="space-y-4 flex-grow overflow-y-auto">
                <AccordionSection title="Technical Questions" qList={questions.technical} sectionKey="technical" expandedSection={expandedSection} setExpandedSection={setExpandedSection} />
                <AccordionSection title="Behavioral Questions" qList={questions.behavioral} sectionKey="behavioral" expandedSection={expandedSection} setExpandedSection={setExpandedSection} />
                <AccordionSection title="Situational Questions" qList={questions.situational} sectionKey="situational" expandedSection={expandedSection} setExpandedSection={setExpandedSection} />
              </div>
            </div>
          ) : (
            <div className="bg-gray-50 rounded-xl border border-gray-200 border-dashed h-full min-h-[400px] flex items-center justify-center text-gray-400 p-8 text-center">
              <div>
                <Zap className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                <p>Generated questions will appear here organized by category.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InterviewQuestions;
