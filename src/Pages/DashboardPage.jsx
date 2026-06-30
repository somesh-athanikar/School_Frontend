import { useEffect, useState } from 'react';
import api from '../Api/axios.js';
import toast from 'react-hot-toast';

const StatCard = ({ label, value, icon, color }) => (
  <div className={`bg-white rounded-2xl p-6 shadow-sm border-l-4 ${color}`}>
    <div className="flex items-center justify-between">
      <div>
        <p className="text-gray-500 text-sm">{label}</p>
        <p className="text-3xl font-bold text-gray-900 mt-1">
          {value ?? <span className="animate-pulse bg-gray-200 rounded h-8 w-16 block" />}
        </p>
      </div>
      <span className="text-4xl">{icon}</span>
    </div>
  </div>
);

export default function DashboardPage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/dashboard')
      .then(r => setStats(r.data))
      .catch(() => toast.error('Failed to load dashboard'));
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard label="Total Students" value={stats?.totalStudents} icon="🎓" color="border-blue-500" />
        <StatCard label="Total Teachers" value={stats?.totalTeachers} icon="👨‍🏫" color="border-green-500" />
        <StatCard label="Total Homework" value={stats?.totalHomework} icon="📚" color="border-purple-500" />
      </div>
      <div className="mt-8 bg-white rounded-2xl p-6 shadow-sm">
        <h3 className="font-semibold text-gray-700 mb-2">Quick Start</h3>
        <p className="text-gray-500 text-sm">Use the sidebar to manage students, teachers, and homework assignments.</p>
      </div>
    </div>
  );
}
