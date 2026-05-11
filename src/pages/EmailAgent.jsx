import React, { useState } from 'react';
import EmailDraft from '../components/EmailDraft';
import { draftEmail } from '../utils/gemini';
import toast from 'react-hot-toast';
import { RefreshCw, Wand2 } from 'lucide-react';

const EmailAgent = () => {
  const [formData, setFormData] = useState({
    candidateName: '',
    jobRole: '',
    companyName: '',
    context: ''
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [acceptedDraft, setAcceptedDraft] = useState('');
  const [rejectedDraft, setRejectedDraft] = useState('');

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleGenerate = async () => {
    const { candidateName, jobRole, companyName } = formData;
    if (!candidateName.trim() || !jobRole.trim() || !companyName.trim()) {
      toast.error('Please fill in candidate name, job role, and company name.');
      return;
    }

    setIsGenerating(true);
    try {
      // Generate both drafts simultaneously
      const [accepted, rejected] = await Promise.all([
        draftEmail(candidateName, jobRole, companyName, 'accepted', formData.context),
        draftEmail(candidateName, jobRole, companyName, 'rejected', formData.context)
      ]);

      setAcceptedDraft(accepted);
      setRejectedDraft(rejected);
      toast.success('Email drafts generated!');
    } catch (error) {
      toast.error('Failed to generate drafts.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleReset = () => {
    setFormData({ candidateName: '', jobRole: '', companyName: '', context: '' });
    setAcceptedDraft('');
    setRejectedDraft('');
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Email Draft Agent</h1>
          <p className="text-gray-500 mt-1">Generate professional acceptance and rejection emails instantly.</p>
        </div>
        <button onClick={handleReset} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md hover:bg-gray-100 transition">
          <RefreshCw className="w-4 h-4" /> Clear / Reset
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h2 className="text-sm font-semibold text-gray-800 mb-4 uppercase tracking-wide">Details</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Candidate Name</label>
                <input
                  type="text"
                  name="candidateName"
                  value={formData.candidateName}
                  onChange={handleChange}
                  placeholder="e.g. Alex Johnson"
                  className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Job Role</label>
                <input
                  type="text"
                  name="jobRole"
                  value={formData.jobRole}
                  onChange={handleChange}
                  placeholder="e.g. UX Researcher"
                  className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Company Name</label>
                <input
                  type="text"
                  name="companyName"
                  value={formData.companyName}
                  onChange={handleChange}
                  placeholder="e.g. Acme Corp"
                  className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Optional Context / Feedback</label>
                <textarea
                  name="context"
                  value={formData.context}
                  onChange={handleChange}
                  placeholder="e.g. Great communication skills, but lacked React experience..."
                  className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 text-sm h-24"
                />
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={isGenerating || !formData.candidateName || !formData.jobRole || !formData.companyName}
              className="w-full mt-6 flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-medium py-3 px-6 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
            >
              {isGenerating ? (
                <><RefreshCw className="w-5 h-5 animate-spin" /> Drafting...</>
              ) : (
                <><Wand2 className="w-5 h-5" /> Generate Drafts</>
              )}
            </button>
          </div>
        </div>

        <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
          <EmailDraft draftText={acceptedDraft} title="Acceptance Draft" onChange={setAcceptedDraft} />
          <EmailDraft draftText={rejectedDraft} title="Rejection Draft" onChange={setRejectedDraft} />
        </div>
      </div>
    </div>
  );
};

export default EmailAgent;