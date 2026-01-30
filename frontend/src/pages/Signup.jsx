import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/api';
import { Lock, User, Mail, Briefcase, GraduationCap } from 'lucide-react';

const INSTITUTES = [
  "Delhi University", "Aligarh Muslim University", "Allahabad University", "IIT Delhi", "IIT Roorkee",
  "UPES", "Graphic Era University", "Jawaharlal Nehru University", "Banaras Hindu University", "Jamia Millia Islamia",
  "IIT Bombay", "IIT Madras", "IIT Kanpur", "IIT Kharagpur", "IIT Guwahati",
  "NIT Trichy", "NIT Warangal", "NIT Surathkal", "BITS Pilani", "VIT Vellore",
  "Manipal Academy of Higher Education", "Amity University", "SRM University", "Thapar Institute", "Anna University",
  "Jadavpur University", "University of Hyderabad", "Calcutta University", "Mumbai University", "Pune University",
  "Panjab University", "Osmania University", "Guru Gobind Singh Indraprastha University", "DTU", "NSUT",
  "IIIT Hyderabad", "IIIT Delhi", "IIIT Bangalore", "Symbiosis International", "Christ University",
  "LPU", "Chandigarh University", "Sharda University", "Galgotias University", "Bennett University",
  "Shiv Nadar University", "Ashoka University", "O.P. Jindal Global University", "Lovely Professional University", "Graphic Era Hill University",
  "Other"
];

const Signup = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    role: 'student',
    password: '',
    confirmPassword: '',
    institute_name: ''
  });
  const [error, setError] = useState('');
  const [showOtherInstitute, setShowOtherInstitute] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (e.target.name === 'institute_name') {
        setShowOtherInstitute(e.target.value === 'Other');
        if (e.target.value === 'Other') {
            setFormData(prev => ({ ...prev, institute_name: '' }));
        }
    }
  };

  const handleInstituteChange = (e) => {
      const val = e.target.value;
      if (val === 'Other') {
          setShowOtherInstitute(true);
          setFormData(prev => ({ ...prev, institute_name: '' }));
      } else {
          setShowOtherInstitute(false);
          setFormData(prev => ({ ...prev, institute_name: val }));
      }
  }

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
        formData.password,
        formData.institute_name
      );
      navigate('/verify-otp', { state: { email: formData.email } });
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

            {/* Institute Selection (Only for Student) */}
            {formData.role === 'student' && (
                <>
                <div className="flex items-center border-2 py-2 px-3 rounded-2xl mb-4">
                  <GraduationCap className="h-5 w-5 text-gray-400" />
                  <select 
                    className="pl-2 outline-none border-none w-full bg-transparent" 
                    onChange={handleInstituteChange}
                    defaultValue=""
                  >
                    <option value="" disabled>Select Institute</option>
                    {INSTITUTES.map((inst) => (
                        <option key={inst} value={inst}>{inst}</option>
                    ))}
                  </select>
                </div>
                {showOtherInstitute && (
                    <div className="flex items-center border-2 py-2 px-3 rounded-2xl mb-4">
                      <GraduationCap className="h-5 w-5 text-gray-400" />
                      <input 
                        className="pl-2 outline-none border-none w-full" 
                        type="text" 
                        name="institute_name"
                        placeholder="Enter Institute Name" 
                        value={formData.institute_name}
                        onChange={handleChange}
                        required
                      />
                    </div>
                )}
                </>
            )}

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
          
          {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
          
          <button type="submit" className="block w-full bg-blue-600 mt-4 py-2 rounded-2xl text-white font-semibold mb-2 hover:bg-blue-700 transition-all">Sign Up</button>
          
          <div className="flex justify-between mt-4">
            <span className="text-sm ml-2 hover:text-blue-500 cursor-pointer">Forgot Password?</span>
            <Link to="/login" className="text-sm ml-2 hover:text-blue-500 cursor-pointer">Already have an account?</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Signup;
