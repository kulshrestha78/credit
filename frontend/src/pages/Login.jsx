import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Lock, User } from 'lucide-react';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('student'); // Added missing state
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = await login(username, password);
      // Redirect based on role
      switch(data.role) {
        case 'student': navigate('/student/dashboard'); break;
        case 'company': navigate('/company/dashboard'); break;
        case 'institute': navigate('/institute/dashboard'); break;
        case 'admin': navigate('/admin/dashboard'); break; // Explicit admin check
        default: navigate('/');
      }
    } catch (err) {
      setError('Invalid credentials');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-500 to-indigo-700">
      <div className="px-8 py-6 text-left bg-white shadow-2xl rounded-2xl w-96 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-blue-600"></div>
        
        <h3 className="text-3xl font-bold text-center text-gray-800 mb-2">Welcome Back</h3>
        <p className="text-center text-gray-500 mb-6">Login to your account</p>

        {/* Visual Role Selector */}
        <div className="flex justify-center mb-6 space-x-2 bg-gray-100 p-1 rounded-lg flex-wrap">
           {['student', 'company', 'institute', 'admin'].map((role) => (
             <button 
               key={role}
               type="button"
               onClick={() => setActiveTab(role)}
               className={`px-3 py-1 text-xs font-medium rounded-md transition-all capitalize mb-1 ${
                 activeTab === role 
                 ? 'bg-white text-blue-600 shadow-sm' 
                 : 'text-gray-500 hover:text-gray-700'
               }`}
             >
               {role}
             </button>
           ))}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mt-4">
            <div className="flex items-center border-2 py-2 px-3 rounded-2xl mb-4">
              <User className="h-5 w-5 text-gray-400" />
              <input 
                className="pl-2 outline-none border-none w-full" 
                type="text" 
                placeholder="Username" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div className="flex items-center border-2 py-2 px-3 rounded-2xl">
              <Lock className="h-5 w-5 text-gray-400" />
              <input 
                className="pl-2 outline-none border-none w-full" 
                type="password" 
                placeholder="Password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>
          {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
          <div className="flex flex-col items-center justify-between">
            <button className="px-6 py-2 mt-4 text-white bg-blue-600 rounded-lg hover:bg-blue-900 w-full">Login</button>
            <Link to="/signup" className="mt-4 text-sm text-blue-600 hover:underline">
              Don't have an account? Sign Up
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
