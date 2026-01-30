import React, { useEffect, useState } from 'react';
import { companyService } from '../services/companyService';
import { authService } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { Users, CheckCircle, Award, LogOut, XCircle, ChevronDown, ChevronUp } from 'lucide-react';

const REJECTION_REASONS = [
  "Not suitable for this role",
  "Position filled",
  "Insufficient experience",
  "Skillset mismatch",
  "Other"
];

const CompanyDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('applications');
  const [applications, setApplications] = useState([]);
  const [newInternship, setNewInternship] = useState({ title: '', description: '' });
  const [completionData, setCompletionData] = useState({}); // { appId: { hours: 0, policy: 'UGC' } }
  const [message, setMessage] = useState('');
  
  // Rejection Modal State
  const [rejectModal, setRejectModal] = useState({ isOpen: false, appId: null });
  const [rejectReason, setRejectReason] = useState('');
  const [customReason, setCustomReason] = useState('');
  
  // Expanded Student Details
  const [expandedRows, setExpandedRows] = useState({});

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

  const openRejectModal = (appId) => {
    setRejectModal({ isOpen: true, appId });
    setRejectReason(REJECTION_REASONS[0]);
    setCustomReason('');
  };

  const handleReject = async () => {
    const reason = rejectReason === 'Other' ? customReason : rejectReason;
    if (!reason) return alert("Please provide a rejection reason");

    try {
      await authService.rejectApplication(rejectModal.appId, reason);
      setMessage('Application rejected successfully');
      setRejectModal({ isOpen: false, appId: null });
      loadApplications();
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error(error);
      setMessage('Failed to reject application');
    }
  };

  const updateCompletionData = (appId, field, value) => {
    setCompletionData(prev => ({
      ...prev,
      [appId]: { ...prev[appId], [field]: value }
    }));
  };

  const toggleRow = (appId) => {
    setExpandedRows(prev => ({ ...prev, [appId]: !prev[appId] }));
  };

  // Calculate Summary Stats
  const totalApplicants = applications.length;
  const completedInternships = applications.filter(a => a.status === 'completed').length;
  const creditsGenerated = applications.reduce((sum, app) => {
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

      {message && <div className={`p-4 rounded ${message.includes('Failed') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>{message}</div>}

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
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Applicant</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Internship</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {applications.map((app) => (
                <React.Fragment key={app.id}>
                <tr>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex items-center cursor-pointer" onClick={() => toggleRow(app.id)}>
                        {expandedRows[app.id] ? <ChevronUp size={16} className="mr-2"/> : <ChevronDown size={16} className="mr-2"/>}
                        <div className="font-bold">{app.student?.username || 'Unknown Student'}</div>
                      </div>
                      <div className="text-gray-500 text-xs ml-6">{app.student?.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{app.internship?.title}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                      ${app.status === 'completed' ? 'bg-green-100 text-green-800' : 
                        app.status === 'rejected' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                      {app.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {app.status === 'applied' && (
                      <div className="flex space-x-2 items-center">
                        <input 
                          type="number" 
                          placeholder="Hrs" 
                          className="w-16 border rounded px-2 py-1"
                          onChange={(e) => updateCompletionData(app.id, 'hours', e.target.value)}
                        />
                        <select 
                          className="border rounded px-2 py-1"
                          onChange={(e) => updateCompletionData(app.id, 'policy', e.target.value)}
                        >
                          <option value="UGC">UGC</option>
                          <option value="AICTE">AICTE</option>
                        </select>
                        <button 
                            onClick={() => handleComplete(app.id)}
                            className="text-white bg-green-500 hover:bg-green-600 px-3 py-1 rounded text-xs"
                        >
                            Approve
                        </button>
                        <button 
                            onClick={() => openRejectModal(app.id)}
                            className="text-white bg-red-500 hover:bg-red-600 px-3 py-1 rounded text-xs"
                        >
                            Reject
                        </button>
                      </div>
                    )}
                    {app.status === 'rejected' && (
                        <span className="text-red-500 text-xs italic">Rejected: {app.rejection_reason}</span>
                    )}
                  </td>
                </tr>
                {expandedRows[app.id] && (
                    <tr className="bg-gray-50">
                        <td colSpan="4" className="px-6 py-4">
                            <div className="text-sm text-gray-700">
                                <p><strong>Institute:</strong> {app.student?.institute_name || 'N/A'}</p>
                                <p><strong>Email:</strong> {app.student?.email}</p>
                                {/* Add more details if available */}
                            </div>
                        </td>
                    </tr>
                )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Rejection Modal */}
      {rejectModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-96 shadow-xl">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-gray-800">Reject Application</h3>
                    <button onClick={() => setRejectModal({ isOpen: false, appId: null })} className="text-gray-500 hover:text-gray-700">
                        <XCircle size={24} />
                    </button>
                </div>
                <p className="text-sm text-gray-600 mb-4">Please select a reason for rejecting this application. This will be sent to the applicant.</p>
                
                <select 
                    className="w-full border p-2 rounded mb-4"
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                >
                    {REJECTION_REASONS.map(r => (
                        <option key={r} value={r}>{r}</option>
                    ))}
                </select>

                {rejectReason === 'Other' && (
                    <textarea 
                        className="w-full border p-2 rounded mb-4"
                        placeholder="Enter specific reason..."
                        value={customReason}
                        onChange={(e) => setCustomReason(e.target.value)}
                        rows="3"
                    />
                )}

                <div className="flex justify-end gap-2">
                    <button 
                        onClick={() => setRejectModal({ isOpen: false, appId: null })}
                        className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleReject}
                        className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                    >
                        Confirm Rejection
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default CompanyDashboard;
