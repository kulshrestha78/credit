import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/api';
import { Lock, User, Mail, Briefcase } from 'lucide-react';

const Signup = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    role: 'student',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    try {
      await authService.register(
        formData.username,
        formData.email,
        formData.role,
        formData.password
      );
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="px-8 py-6 mt-4 text-left bg-white shadow-lg rounded-lg w-96">
        <h3 className="text-2xl font-bold text-center text-gray-800">Sign Up</h3>
        <form onSubmit={handleSubmit}>
          <div className="mt-4">
            {/* Username */}
            <div className="flex items-center border-2 py-2 px-3 rounded-2xl mb-4">
              <User className="h-5 w-5 text-gray-400" />
              <input 
                className="pl-2 outline-none border-none w-full" 
                type="text" 
                name="username"
                placeholder="Username" 
                value={formData.username}
                onChange={handleChange}
                required
              />
            </div>
            {/* Email */}
            <div className="flex items-center border-2 py-2 px-3 rounded-2xl mb-4">
              <Mail className="h-5 w-5 text-gray-400" />
              <input 
                className="pl-2 outline-none border-none w-full" 
                type="email" 
                name="email"
                placeholder="Email" 
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
            {/* Role */}
            <div className="flex items-center border-2 py-2 px-3 rounded-2xl mb-4">
              <Briefcase className="h-5 w-5 text-gray-400" />
              <select 
                className="pl-2 outline-none border-none w-full bg-transparent" 
                name="role"
                value={formData.role}
                onChange={handleChange}
              >
                <option value="student">Student</option>
                <option value="company">Company</option>
                <option value="institute">Institute</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            {/* Password */}
            <div className="flex items-center border-2 py-2 px-3 rounded-2xl mb-4">
              <Lock className="h-5 w-5 text-gray-400" />
              <input 
                className="pl-2 outline-none border-none w-full" 
                type="password" 
                name="password"
                placeholder="Password" 
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>
             {/* Confirm Password */}
             <div className="flex items-center border-2 py-2 px-3 rounded-2xl mb-4">
              <Lock className="h-5 w-5 text-gray-400" />
              <input 
                className="pl-2 outline-none border-none w-full" 
                type="password" 
                name="confirmPassword"
                placeholder="Confirm Password" 
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>
          </div>
          {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
          <div className="flex flex-col items-center justify-between">
            <button className="px-6 py-2 mt-4 text-white bg-blue-600 rounded-lg hover:bg-blue-900 w-full">Sign Up</button>
            <Link to="/login" className="mt-4 text-sm text-blue-600 hover:underline">
              Already have an account? Login
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Signup;
