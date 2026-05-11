import React from 'react';
import { Mail, Phone, GraduationCap, Briefcase, CheckCircle2, XCircle } from 'lucide-react';

const ScoreCard = ({ analysis }) => {
  if (!analysis) return null;

  const {
    name,
    email,
    phone,
    skills,
    experience,
    education,
    matchScore,
    strengths,
    weaknesses
  } = analysis;

  const getScoreColor = (score) => {
    if (score >= 70) return 'text-green-500 stroke-green-500';
    if (score >= 40) return 'text-yellow-500 stroke-yellow-500';
    return 'text-red-500 stroke-red-500';
  };

  const scoreColorClass = getScoreColor(matchScore);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="p-6 border-b border-gray-100 flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{name}</h2>
          <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
            {email && <span className="flex items-center gap-1"><Mail className="w-4 h-4" /> {email}</span>}
            {phone && <span className="flex items-center gap-1"><Phone className="w-4 h-4" /> {phone}</span>}
          </div>
        </div>

        {/* Circular Progress for Match Score */}
        <div className="relative w-24 h-24 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
            <path
              className="stroke-gray-200"
              strokeWidth="3"
              fill="none"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
            <path
              className={`${scoreColorClass.split(' ')[1]} transition-all duration-1000 ease-out`}
              strokeWidth="3"
              strokeDasharray={`${matchScore}, 100`}
              fill="none"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
          </svg>
          <div className="absolute flex flex-col items-center justify-center">
            <span className={`text-xl font-bold ${scoreColorClass.split(' ')[0]}`}>{matchScore}%</span>
            <span className="text-[10px] text-gray-500 font-medium">MATCH</span>
          </div>
        </div>
      </div>

      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div>
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-primary-500" /> Experience & Education
            </h3>
            <div className="space-y-2 text-sm text-gray-700 bg-gray-50 p-4 rounded-lg">
              <p><span className="font-medium">Experience:</span> {experience}</p>
              <p><span className="font-medium">Education:</span> {education}</p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3">Top Skills</h3>
            <div className="flex flex-wrap gap-2">
              {skills?.map((skill, idx) => (
                <span key={idx} className="px-2.5 py-1 bg-primary-50 text-primary-700 text-xs font-medium rounded-full border border-primary-100">
                  {skill}
                </span>
              ))}
              {(!skills || skills.length === 0) && <span className="text-sm text-gray-500">No specific skills extracted.</span>}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3 flex items-center gap-2 text-green-700">
              <CheckCircle2 className="w-4 h-4" /> Strengths
            </h3>
            <ul className="space-y-2">
              {strengths?.map((item, idx) => (
                <li key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                  <span className="text-green-500 mt-0.5">•</span> {item}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3 flex items-center gap-2 text-red-700">
              <XCircle className="w-4 h-4" /> Areas of Concern
            </h3>
            <ul className="space-y-2">
              {weaknesses?.map((item, idx) => (
                <li key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                  <span className="text-red-500 mt-0.5">•</span> {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScoreCard;