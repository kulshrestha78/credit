import React, { useEffect, useState } from 'react';
import { studentService } from '../services/studentService';
import { authService } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { Briefcase, CheckCircle, Clock, PieChart as PieIcon, LogOut, User } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const StudentDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [internships, setInternships] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadDashboard();
    loadInternships();
  }, []);

  const loadDashboard = async () => {
    try {
      const data = await studentService.getDashboard();
      setStats(data);
    } catch (error) {
      console.error(error);
    }
  };

  const loadInternships = async () => {
    try {
      const data = await studentService.getInternships();
      setInternships(data);
    } catch (error) {
      console.error(error);
    }
  };

  const apply = async (id) => {
    try {
      await studentService.applyInternship(id);
      setMessage('Applied successfully!');
      loadDashboard();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Failed to apply (maybe already applied?)');
    }
  };

  // Prepare Pie Chart Data
  const getPieData = () => {
    if (!stats || !stats.credits) return [];
    
    // Group credits by policy
    const policyCount = stats.credits.reduce((acc, curr) => {
        if (curr.status === 'APPROVED') {
            const policy = curr.policy_type || 'UGC';
            acc[policy] = (acc[policy] || 0) + curr.credits_calculated;
        }
        return acc;
    }, {});

    return Object.keys(policyCount).map(key => ({
        name: key,
        value: policyCount[key]
    }));
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];
  const pieData = getPieData();

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  return (
    <div className="space-y-6">
      {/* Header with Logout */}
      <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm">
        <h2 className="text-2xl font-bold text-gray-800">Student Portal</h2>
        <button 
             onClick={handleLogout} 
             className="flex items-center gap-2 text-red-600 hover:text-red-800 transition-colors px-3 py-1 rounded-md hover:bg-red-50"
        >
             <LogOut size={18} /> Logout
        </button>
      </div>

      <div className="flex space-x-4 border-b">
        <button 
          className={`pb-2 ${activeTab === 'dashboard' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
          onClick={() => setActiveTab('dashboard')}
        >
          My Dashboard
        </button>
        <button 
          className={`pb-2 ${activeTab === 'internships' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
          onClick={() => setActiveTab('internships')}
        >
          Available Internships
        </button>
      </div>

      {message && <div className="p-4 bg-green-100 text-green-700 rounded">{message}</div>}

      {activeTab === 'dashboard' && stats && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-6 rounded-lg shadow flex items-center">
              <div className="p-3 rounded-full bg-blue-100 text-blue-600 mr-4">
                <CheckCircle size={24} />
              </div>
              <div>
                <p className="text-gray-500 text-sm">Total Credits</p>
                <p className="text-2xl font-bold">{stats.total_credits}</p>
              </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow flex items-center">
              <div className="p-3 rounded-full bg-yellow-100 text-yellow-600 mr-4">
                <Clock size={24} />
              </div>
              <div>
                <p className="text-gray-500 text-sm">Applications</p>
                <p className="text-2xl font-bold">{stats.applications.length}</p>
              </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow flex items-center">
              <div className="p-3 rounded-full bg-purple-100 text-purple-600 mr-4">
                <PieIcon size={24} />
              </div>
              <div>
                <p className="text-gray-500 text-sm">Policies Used</p>
                <p className="text-2xl font-bold">{pieData.length}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                  <h3 className="text-lg font-semibold mb-2">My Applications</h3>
                  <div className="bg-white shadow rounded-lg overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Credits</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {stats.applications.map((app) => (
                        <tr key={app.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{app.id}</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                                ${app.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                {app.status}
                            </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {/* Find credit for this app if exists */}
                                {stats.credits.find(c => c.application_id === app.id)?.credits_calculated || '-'}
                            </td>
                        </tr>
                        ))}
                    </tbody>
                    </table>
                  </div>
              </div>

              <div>
                  <h3 className="text-lg font-semibold mb-2">Credits Distribution (Policy)</h3>
                  <div className="bg-white p-4 rounded-lg shadow h-64">
                      {pieData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {pieData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                      ) : (
                          <div className="flex items-center justify-center h-full text-gray-400">
                              No approved credits yet
                          </div>
                      )}
                  </div>
              </div>
          </div>
        </div>
      )}

      {activeTab === 'internships' && (
        <div className="grid grid-cols-1 gap-4">
            {internships.map(internship => (
                <div key={internship.id} className="bg-white p-6 rounded-lg shadow border border-gray-100">
                    <h3 className="text-xl font-bold text-gray-800">{internship.title}</h3>
                    <p className="text-gray-600 mt-2">{internship.description}</p>
                    <div className="mt-4 flex justify-between items-center">
                        <span className="text-sm text-gray-500">Posted by Company ID: {internship.company_id}</span>
                        <button 
                            onClick={() => apply(internship.id)}
                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                        >
                            Apply Now
                        </button>
                    </div>
                </div>
            ))}
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
