import React, { useEffect, useState, useRef } from 'react';
import { instituteService } from '../services/instituteService';
import { authService } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { Download, Check, X, FileText, Image, Filter, LogOut } from 'lucide-react';
import { 
    BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import html2canvas from 'html2canvas';

const InstituteDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const dashboardRef = useRef(null);
  const [pendingCredits, setPendingCredits] = useState([]);
  const [message, setMessage] = useState('');
  const [filters, setFilters] = useState({
      startDate: '',
      endDate: '',
      policy: 'ALL'
  });

  useEffect(() => {
    loadData();
  }, [filters]); // Reload when filters change (future implementation)

  const loadData = async () => {
    try {
      const statsData = await instituteService.getAnalytics(filters);
      setStats(statsData);
      const pendingData = await instituteService.getPendingCredits();
      setPendingCredits(pendingData);
    } catch (error) {
      console.error(error);
    }
  };

  const handleApprove = async (id) => {
    try {
      await instituteService.approveCredit(id);
      setMessage('Credit Approved');
      loadData();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Failed to approve');
    }
  };

  const handleReject = async (id) => {
    try {
      await instituteService.rejectCredit(id);
      setMessage('Credit Rejected');
      loadData();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Failed to reject');
    }
  };

  const handleDownload = async (type) => {
    try {
      if (type === 'image') {
          if (dashboardRef.current) {
            // Temporary style override for html2canvas compatibility
            const originalStyle = dashboardRef.current.getAttribute('style');
            dashboardRef.current.style.backgroundColor = '#ffffff';
            dashboardRef.current.style.color = '#000000';
            
            try {
              const canvas = await html2canvas(dashboardRef.current, {
                useCORS: true,
                backgroundColor: '#ffffff', // Force white background
                ignoreElements: (element) => element.classList.contains('no-print') // Optional: ignore specific elements
              });
              const url = canvas.toDataURL('image/png');
              const link = document.createElement('a');
              link.href = url;
              link.download = 'dashboard_snapshot.png';
              document.body.appendChild(link);
              link.click();
              link.remove();
            } finally {
               // Restore style
               if (originalStyle) {
                 dashboardRef.current.setAttribute('style', originalStyle);
               } else {
                 dashboardRef.current.removeAttribute('style');
               }
            }
          }
          return;
      }

      let blob;
      let filename;
      
      if (type === 'csv') {
          blob = await instituteService.downloadCSV(filters);
          filename = 'credits_report.csv';
      } else if (type === 'pdf') {
          blob = await instituteService.downloadPDF(filters);
          filename = 'credits_report.pdf';
      }

      if (blob) {
          const url = window.URL.createObjectURL(new Blob([blob]));
          const link = document.createElement('a');
          link.href = url;
          link.setAttribute('download', filename);
          document.body.appendChild(link);
          link.click();
          link.remove();
      }
    } catch (error) {
      console.error("Download failed", error);
      setMessage('Download failed');
    }
  };

  const handleFilterChange = (e) => {
      const { name, value } = e.target;
      setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  return (
    <div className="space-y-8" ref={dashboardRef}>
      {/* Header with Logout */}
      <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm no-print">
        <h2 className="text-2xl font-bold text-gray-800">Institute Dashboard</h2>
        <button 
             onClick={handleLogout} 
             className="flex items-center gap-2 text-red-600 hover:text-red-800 transition-colors px-3 py-1 rounded-md hover:bg-red-50"
        >
             <LogOut size={18} /> Logout
        </button>
      </div>

      {message && <div className="p-4 bg-blue-100 text-blue-700 rounded">{message}</div>}

      <div className="flex justify-between items-center no-print">
        <h2 className="text-2xl font-bold text-gray-800">Analytics & Reports</h2>
      </div>

      {/* Filters Section */}
      <div className="bg-white p-4 rounded-lg shadow flex flex-wrap items-center gap-4">
          <div className="flex items-center space-x-2 text-gray-600">
              <Filter size={20} />
              <span className="font-semibold">Filters:</span>
          </div>
          <div>
              <input 
                  type="date" 
                  name="startDate" 
                  value={filters.startDate}
                  onChange={handleFilterChange}
                  className="border rounded px-3 py-1" 
              />
              <span className="mx-2 text-gray-400">to</span>
              <input 
                  type="date" 
                  name="endDate" 
                  value={filters.endDate}
                  onChange={handleFilterChange}
                  className="border rounded px-3 py-1" 
              />
          </div>
          <div>
              <select 
                  name="policy" 
                  value={filters.policy} 
                  onChange={handleFilterChange}
                  className="border rounded px-3 py-1 bg-white"
              >
                  <option value="ALL">All Policies</option>
                  <option value="UGC">UGC</option>
                  <option value="AICTE">AICTE</option>
              </select>
          </div>
      </div>

      {stats && (
        <>
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-6 rounded-lg shadow border-l-4 border-blue-500">
                <h3 className="text-gray-500 text-sm">Total Approved Credits</h3>
                <p className="text-3xl font-bold">{stats.total_credits}</p>
                <div className="text-xs text-gray-400 mt-1">
                    {stats.approved} requests approved
                </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow border-l-4 border-green-500">
                <h3 className="text-gray-500 text-sm">UGC Policy</h3>
                <p className="text-3xl font-bold text-green-600">{stats.ugc_count}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow border-l-4 border-purple-500">
                <h3 className="text-gray-500 text-sm">AICTE Policy</h3>
                <p className="text-3xl font-bold text-purple-600">{stats.aicte_count}</p>
            </div>
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Bar Chart: Policy Distribution */}
                <div className="bg-white p-4 rounded-lg shadow">
                    <h3 className="text-lg font-semibold mb-4">Policy-wise Credits</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={stats.policy_stats}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="name" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Bar dataKey="value" fill="#8884d8" name="Credits" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Line Chart: Month-wise Trend */}
                <div className="bg-white p-4 rounded-lg shadow">
                    <h3 className="text-lg font-semibold mb-4">Monthly Credit Trend</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={stats.monthly_stats}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="month" />
                                <YAxis />
                                <Tooltip />
                                <Legend />
                                <Line type="monotone" dataKey="credits" stroke="#82ca9d" name="Credits Issued" />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </>
      )}

      {/* Pending Approvals & Exports */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <h3 className="text-lg font-bold">Pending Approvals</h3>
        <div className="flex space-x-2">
          <button 
            onClick={() => handleDownload('csv')}
            className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition-colors"
          >
            <Download size={16} />
            <span>CSV</span>
          </button>
          <button 
            onClick={() => handleDownload('pdf')}
            className="flex items-center space-x-2 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors"
          >
            <FileText size={16} />
            <span>PDF</span>
          </button>
          <button 
            onClick={() => handleDownload('image')}
            className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors"
          >
            <Image size={16} />
            <span>Image</span>
          </button>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Credits</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Policy</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hours</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {pendingCredits.map((req) => (
              <tr key={req.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{req.student_id}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-bold">{req.credits_calculated}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{req.policy_type}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{req.hours}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                  <button 
                    onClick={() => handleApprove(req.id)}
                    className="text-green-600 hover:text-green-900 bg-green-100 p-1 rounded"
                    title="Approve"
                  >
                    <Check size={20} />
                  </button>
                  <button 
                    onClick={() => handleReject(req.id)}
                    className="text-red-600 hover:text-red-900 bg-red-100 p-1 rounded"
                    title="Reject"
                  >
                    <X size={20} />
                  </button>
                </td>
              </tr>
            ))}
            {pendingCredits.length === 0 && (
              <tr>
                <td colSpan="5" className="px-6 py-4 text-center text-gray-500">No pending requests</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default InstituteDashboard;
