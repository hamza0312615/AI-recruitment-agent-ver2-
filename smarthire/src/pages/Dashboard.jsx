import React from 'react';
import { FileText, UserCheck, Calendar, Mail } from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, color }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex items-center gap-4">
    <div className={`p-4 rounded-full ${color} bg-opacity-10 flex items-center justify-center`}>
      <Icon className={`w-6 h-6 ${color.replace('bg-', 'text-').replace('-100', '-600')}`} />
    </div>
    <div>
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
    </div>
  </div>
);

const Dashboard = () => {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Welcome to SmartHire</h1>
        <p className="text-gray-500 mt-1">Here's what's happening with your recruitment today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total CVs Analyzed" value="1,248" icon={FileText} color="bg-blue-100 text-blue-600" />
        <StatCard title="Shortlisted Candidates" value="342" icon={UserCheck} color="bg-green-100 text-green-600" />
        <StatCard title="Interviews Scheduled" value="89" icon={Calendar} color="bg-purple-100 text-purple-600" />
        <StatCard title="Emails Drafted" value="456" icon={Mail} color="bg-orange-100 text-orange-600" />
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800">Recent Activity</h2>
        </div>
        <div className="p-0">
          <ul className="divide-y divide-gray-100">
            {[
              { text: "Analyzed CV for 'Frontend Developer' role", time: "2 hours ago", icon: FileText, color: "text-blue-500" },
              { text: "Shortlisted John Doe for 'UX Designer' role (Match: 92%)", time: "4 hours ago", icon: UserCheck, color: "text-green-500" },
              { text: "Generated interview questions for 'Backend Engineer'", time: "Yesterday", icon: Calendar, color: "text-purple-500" },
              { text: "Drafted rejection email for Jane Smith", time: "Yesterday", icon: Mail, color: "text-orange-500" },
            ].map((activity, idx) => {
              const Icon = activity.icon;
              return (
                <li key={idx} className="px-6 py-4 flex items-start gap-4 hover:bg-gray-50 transition-colors">
                  <div className="mt-1"><Icon className={`w-5 h-5 ${activity.color}`} /></div>
                  <div>
                    <p className="text-sm text-gray-800 font-medium">{activity.text}</p>
                    <p className="text-xs text-gray-500 mt-1">{activity.time}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;