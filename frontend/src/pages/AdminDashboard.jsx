import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, BookOpen, Building, LogOut, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { authService } from '../services/api';

const AdminDashboard = () => {
  const navigate = useNavigate();
  // Mock data for now, would typically come from an adminService
  const [stats, setStats] = useState({
    users: 0,
    institutes: 0,
    companies: 0
  });

  useEffect(() => {
    // Fetch stats here
    setStats({ users: 150, institutes: 12, companies: 45 });
  }, []);

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-100 font-sans">
      {/* Navbar */}
      <nav className="bg-white shadow-md px-8 py-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-blue-700">Admin Portal</h1>
        <div className="flex items-center gap-4">
           <span className="text-gray-600 font-medium">Administrator</span>
           <button 
             onClick={handleLogout} 
             className="flex items-center gap-2 text-red-600 hover:text-red-800 transition-colors"
           >
             <LogOut size={20} /> Logout
           </button>
        </div>
      </nav>

      <div className="p-8">
        <h2 className="text-3xl font-bold text-gray-800 mb-6">System Overview</h2>
        
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-blue-500 flex items-center justify-between">
             <div>
                <p className="text-gray-500 text-sm">Total Users</p>
                <h3 className="text-3xl font-bold text-gray-800">{stats.users}</h3>
             </div>
             <Users className="text-blue-200 h-12 w-12" />
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-green-500 flex items-center justify-between">
             <div>
                <p className="text-gray-500 text-sm">Registered Institutes</p>
                <h3 className="text-3xl font-bold text-gray-800">{stats.institutes}</h3>
             </div>
             <BookOpen className="text-green-200 h-12 w-12" />
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm border-l-4 border-purple-500 flex items-center justify-between">
             <div>
                <p className="text-gray-500 text-sm">Partner Companies</p>
                <h3 className="text-3xl font-bold text-gray-800">{stats.companies}</h3>
             </div>
             <Building className="text-purple-200 h-12 w-12" />
          </div>
        </div>

        {/* Recent Activity / Logs Placeholder */}
        <div className="bg-white rounded-xl shadow-sm p-6">
           <h3 className="text-xl font-bold text-gray-800 mb-4">System Health</h3>
           <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-100">
                  <div className="flex items-center gap-3">
                     <CheckCircle className="text-green-600" size={20} />
                     <span className="text-gray-700">Database Connection</span>
                  </div>
                  <span className="text-green-600 font-medium">Stable</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-100">
                  <div className="flex items-center gap-3">
                     <AlertCircle className="text-blue-600" size={20} />
                     <span className="text-gray-700">Pending Validations</span>
                  </div>
                  <span className="text-blue-600 font-medium">5 Requests</span>
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
