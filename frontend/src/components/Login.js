import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(formData.email, formData.password);
    
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error);
    }
    
    setLoading(false);
  };

  return (
<div className="min-h-screen bg-gradient-to-br from-ai-primary via-ai-secondary to-recipe-herb flex items-center justify-center p-4">
  <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl p-8 w-full max-w-md border border-ai-secondary/20">

    <div className="text-center ">
  <div className="flex justify-center items-center gap-50 mb-4">
    <img 
      src="/images/robot-is-cooking.png" 
      alt="Recipio AI" 
      className="h-10 w-10"
    />
    <h1 className="text-3xl font-bold bg-gradient-to-r from-ai-primary to-recipe-tomato bg-clip-text text-transparent">
      Recipio AI
    </h1>
  </div>
  <h2 className="text-2xl font-bold text-gray-800">Welcome Back, Chef!</h2>
  <p className="text-gray-600 mt-2">Sign in to your AI-powered kitchen</p>
</div>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl mb-6">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div className="mb-6">
            <label htmlFor="email" className="block text-ai-dark font-semibold mb-2">
              👤 Username
            </label>
            <input
              type="text"
              id="username"
              name="email"
              value={formData.username}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-ai-secondary/30 rounded-xl focus:ring-2 focus:ring-ai-primary focus:border-ai-primary transition-all bg-white/50"
              required
            />
          </div>
          
          <div className="mb-6">
            <label htmlFor="password" className="block text-ai-dark font-semibold mb-2">
              🔒 Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-ai-secondary/30 rounded-xl focus:ring-2 focus:ring-ai-primary focus:border-ai-primary transition-all bg-white/50"
              required
            />
          </div>
          
          <button 
            type="submit" 
            className="w-full bg-gradient-to-r from-ai-primary to-ai-secondary hover:from-ai-primary/90 hover:to-ai-secondary/90 text-black font-bold py-4 px-6 rounded-xl transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            disabled={loading}
          >
            {loading ? (
<span className="flex items-center justify-center gap-2 text-black">
      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-black"></div>
      Accessing AI Kitchen...
    </span>
            ) : (
              '🚀 Enter AI Kitchen'
            )}
          </button>
        </form>
        
        <div className="text-center mt-8 p-4 bg-ai-primary/5 rounded-xl border border-ai-primary/10">
          <p className="text-neutral-slate">
            New to Recipio AI?{' '}
            <Link to="/register" className="text-ai-primary hover:text-ai-secondary font-bold transition-colors">
              Create Your Chef Account
            </Link>
          </p>
        </div>

        {/* Feature Highlights */}
        <div className="mt-8 grid grid-cols-2 gap-3 text-xs">
          <div className="text-center p-2 bg-recipe-herb/10 rounded-lg">
            <div className="font-bold text-recipe-herb">AI Substitutions</div>
          </div>
          <div className="text-center p-2 bg-ai-primary/10 rounded-lg">
            <div className="font-bold text-ai-primary">Smart Recipes</div>
          </div>
          <div className="text-center p-2 bg-recipe-spice/10 rounded-lg">
            <div className="font-bold text-recipe-spice">Personalized</div>
          </div>
          <div className="text-center p-2 bg-ai-secondary/10 rounded-lg">
            <div className="font-bold text-ai-secondary">Instant Results</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;