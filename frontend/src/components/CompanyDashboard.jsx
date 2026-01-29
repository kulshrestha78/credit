import React, { useEffect, useState } from 'react';
import { companyService } from '../services/companyService';
import { authService } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { Users, CheckCircle, Award, LogOut } from 'lucide-react';

const CompanyDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('applications');
  const [applications, setApplications] = useState([]);
  const [newInternship, setNewInternship] = useState({ title: '', description: '' });
  const [completionData, setCompletionData] = useState({}); // { appId: { hours: 0, policy: 'UGC' } }
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadApplications();
  }, []);

  const loadApplications = async () => {
    try {
      const data = await companyService.getApplications();
      setApplications(data);
    } catch (error) {
      console.error(error);
    }
  };

  const handlePostInternship = async (e) => {
    e.preventDefault();
    try {
      await companyService.postInternship(newInternship.title, newInternship.description);
      setMessage('Internship posted successfully!');
      setNewInternship({ title: '', description: '' });
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage('Failed to post internship');
    }
  };

  const handleComplete = async (appId) => {
    const data = completionData[appId];
    if (!data || !data.hours) return alert("Please enter hours");
    
    try {
      await companyService.completeInternship(appId, parseInt(data.hours), data.policy || 'UGC');
      setMessage('Internship marked completed!');
      loadApplications();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error(error);
      setMessage('Failed to complete');
    }
  };

  const updateCompletionData = (appId, field, value) => {
    setCompletionData(prev => ({
      ...prev,
      [appId]: { ...prev[appId], [field]: value }
    }));
  };

  // Calculate Summary Stats
  const totalApplicants = applications.length;
  const completedInternships = applications.filter(a => a.status === 'completed').length;
  const creditsGenerated = applications.reduce((sum, app) => {
    // Sum up credits from all credit requests associated with this application
    const appCredits = app.credit_request?.reduce((s, c) => s + c.credits_calculated, 0) || 0;
    return sum + appCredits;
  }, 0);

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  return (
    <div className="space-y-6">
      {/* Header with Logout */}
      <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm">
        <h2 className="text-2xl font-bold text-gray-800">Company Portal</h2>
        <button 
             onClick={handleLogout} 
             className="flex items-center gap-2 text-red-600 hover:text-red-800 transition-colors px-3 py-1 rounded-md hover:bg-red-50"
        >
             <LogOut size={18} /> Logout
        </button>
      </div>

      <div className="flex space-x-4 border-b">
        <button 
          className={`pb-2 ${activeTab === 'applications' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
          onClick={() => setActiveTab('applications')}
        >
          Applications
        </button>
        <button 
          className={`pb-2 ${activeTab === 'post' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}
          onClick={() => setActiveTab('post')}
        >
          Post Internship
        </button>
      </div>

      {message && <div className="p-4 bg-green-100 text-green-700 rounded">{message}</div>}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-lg shadow flex items-center border-l-4 border-blue-500">
            <div className="p-3 rounded-full bg-blue-100 text-blue-600 mr-4">
                <Users size={24} />
            </div>
            <div>
                <h3 className="text-gray-500 text-sm">Total Applicants</h3>
                <p className="text-2xl font-bold">{totalApplicants}</p>
            </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow flex items-center border-l-4 border-green-500">
            <div className="p-3 rounded-full bg-green-100 text-green-600 mr-4">
                <CheckCircle size={24} />
            </div>
            <div>
                <h3 className="text-gray-500 text-sm">Completed Internships</h3>
                <p className="text-2xl font-bold">{completedInternships}</p>
            </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow flex items-center border-l-4 border-purple-500">
            <div className="p-3 rounded-full bg-purple-100 text-purple-600 mr-4">
                <Award size={24} />
            </div>
            <div>
                <h3 className="text-gray-500 text-sm">Credits Generated</h3>
                <p className="text-2xl font-bold">{creditsGenerated}</p>
                <p className="text-xs text-gray-400">Read-only</p>
            </div>
        </div>
      </div>

      {activeTab === 'post' && (
        <div className="bg-white p-6 rounded-lg shadow max-w-lg">
          <h3 className="text-lg font-bold mb-4">Post New Internship</h3>
          <form onSubmit={handlePostInternship} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Title</label>
              <input 
                type="text" 
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                value={newInternship.title}
                onChange={e => setNewInternship({...newInternship, title: e.target.value})}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <textarea 
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
                value={newInternship.description}
                onChange={e => setNewInternship({...newInternship, description: e.target.value})}
                required
              />
            </div>
            <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Post</button>
          </form>
        </div>
      )}

      {activeTab === 'applications' && (
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Internship</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {applications.map((app) => (
                <tr key={app.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{app.student_id}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{app.internship?.title}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                      ${app.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                      {app.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {app.status === 'applied' && (
                      <div className="flex space-x-2">
                        <input 
                          type="number" 
                          placeholder="Hours" 
                          className="w-20 border rounded px-2"
                          onChange={(e) => updateCompletionData(app.id, 'hours', e.target.value)}
                        />
                        <select 
                          className="border rounded px-2"
                          onChange={(e) => updateCompletionData(app.id, 'policy', e.target.value)}
                        >
                          <option value="UGC">UGC</option>
                          <option value="AICTE">AICTE</option>
                        </select>
                        <button 
                          onClick={() => handleComplete(app.id)}
                          className="text-green-600 hover:text-green-900"
                        >
                          Complete
                        </button>
                      </div>
                    )}
                    {app.status === 'completed' && (
                        <span className="text-gray-500 text-xs">
                            {app.credit_request?.length > 0 
                                ? `Credits: ${app.credit_request[0].credits_calculated}` 
                                : 'Processing Credits...'}
                        </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default CompanyDashboard;
