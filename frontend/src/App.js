import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import ChefGPTChat from './components/chefgpt';  // Fixed typo
import ChefGPTModal from './components/ChefGPTModal';
import Profile from './components/Profile';
import Navbar from './components/Navbar';
import ExploreRecipes from './components/ExplorerRecipes';
import RecipeDetail from './components/RecipeDetail';
import RecipeGenerator from './components/Recipegenerator';
import './index.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Navbar />
          <div className="container">
            <Routes>
              // In your App.js or routing file
<Route path="/recipes" element={<ExploreRecipes />} />
<Route path="/recipes/generate" element={<RecipeGenerator />} />
<Route path="/recipes/:id" element={<RecipeDetail />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
              {/* Add the new routes for your dashboard links */}
              <Route path="/recipes/generate" element={<RecipeGenerator />} />
              {/* Optional: ChefGPT standalone page if needed */}
              <Route path="/chefgpt" element={<ProtectedRoute><ChefGPTChat /></ProtectedRoute>} />
              <Route path="/" element={<Navigate to="/dashboard" />} />
              {/* Add a catch-all route for 404 */}
              <Route path="*" element={<div className="text-center mt-20"><h1 className="text-3xl font-bold">404 - Page Not Found</h1></div>} />
            </Routes>
          </div>
        </div>
      </Router>
    </AuthProvider>
  );
}

// Protected route component
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }
  
  return user ? children : <Navigate to="/login" />;
}

export default App;