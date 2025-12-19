import React, { useState } from 'react'; // Add useState import
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import { ChefHat, Brain, Search, Clock, Star, TrendingUp, Flame, Users, BookOpen, Sparkles } from 'lucide-react';
import ChefGPTModal from '../components/ChefGPTModal'; // Make sure this path is correct

const Dashboard = () => {
  const { user } = useAuth();
  const [showChefGPT, setShowChefGPT] = useState(false); // Add this state

  const stats = [
    { label: 'Recipes Created', value: '0', icon: ChefHat, color: 'from-orange-500 to-red-500' },
    { label: 'AI Suggestions', value: '0', icon: Brain, color: 'from-purple-500 to-blue-500' },
    { label: 'Cooking Time Saved', value: '0h', icon: Clock, color: 'from-green-500 to-emerald-500' },
    { label: 'Recipe Ratings', value: '⭐ 0', icon: Star, color: 'from-yellow-500 to-amber-500' },
  ];

  const trendingRecipes = [
    { id: 1, name: 'AI-Generated Ramen', category: 'Japanese', time: '25 min', image: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=300' },
    { id: 2, name: 'Smart Pasta Carbonara', category: 'Italian', time: '20 min', image: 'https://images.unsplash.com/photo-1598866594230-a7c12756260f?auto=format&fit=crop&w-300' },
    { id: 3, name: 'AI-Optimized Salad', category: 'Healthy', time: '15 min', image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=300' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-orange-50">
      {/* Add the ChefGPT Modal */}
      <ChefGPTModal 
        isOpen={showChefGPT} 
        onClose={() => setShowChefGPT(false)} 
      />

      {/* Hero Header */}
      <div className="relative overflow-hidden bg-gradient-to-r from-orange-600 via-red-500 to-pink-500">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=2000')] opacity-10"></div>
        <div className="relative max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl mb-6">
              <ChefHat className="w-12 h-12 text-white" />
              <Brain className="w-8 h-8 text-white -ml-4" />
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">
              Welcome, Chef <span className="text-yellow-300">{user?.first_name || user?.username}!</span>
            </h1>
            <p className="text-xl text-orange-100 max-w-3xl mx-auto">
              Your AI-powered culinary assistant is ready to help you create, explore, and transform recipes
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 -mt-12">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white rounded-2xl shadow-lg p-6 transform hover:scale-[1.02] transition-all duration-300">
              <div className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${stat.color} mb-4`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <div className="text-3xl font-bold text-gray-900">{stat.value}</div>
              <div className="text-gray-600">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Features */}
          <div className="lg:col-span-2">
            {/* Quick Actions */}
            <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-8 flex items-center gap-3">
                <div className="p-2 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg">
                  <Flame className="w-6 h-6 text-white" />
                </div>
                Quick Actions
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
<Link 
  to="/recipes/generate" 
  className="group bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-200 rounded-2xl p-6 hover:shadow-2xl transition-all duration-300"
>
  <div className="flex items-center gap-4 mb-4">
    <div className="p-3 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl group-hover:scale-110 transition-transform">
      <Sparkles className="w-6 h-6 text-white" />
    </div>
    <h3 className="text-xl font-bold text-gray-900">Generate Recipe</h3>
  </div>
  <p className="text-gray-600 mb-4">Create unique recipes from your ingredients</p>
  <div className="inline-flex items-center gap-2 text-blue-600 font-semibold">
    Start Creating →
  </div>
</Link>

                {/* CORRECTED: Replaced the Link with button for ChefGPT */}
                <button 
                  onClick={() => setShowChefGPT(true)}
                  className="group bg-gradient-to-br from-purple-50 to-blue-50 border border-purple-200 rounded-2xl p-6 hover:shadow-2xl transition-all duration-300 text-left"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="p-3 bg-gradient-to-r from-purple-500 to-blue-500 rounded-xl group-hover:scale-110 transition-transform">
                      <Brain className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">Smart Substitutions</h3>
                  </div>
                  <p className="text-gray-600 mb-4">Chat with ChefGPT for personalized ingredient alternatives</p>
                  <div className="inline-flex items-center gap-2 text-purple-600 font-semibold">
                    Try AI Magic →
                  </div>
                </button>

                <Link 
                  to="/recipes" 
                  className="group bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 rounded-2xl p-6 hover:shadow-2xl transition-all duration-300"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="p-3 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl group-hover:scale-110 transition-transform">
                      <Search className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">Explore Recipes</h3>
                  </div>
                  <p className="text-gray-600 mb-4">Discover thousands of AI-optimized recipes</p>
                  <div className="inline-flex items-center gap-2 text-green-600 font-semibold">
                    Start Exploring →
                  </div>
                </Link>

                <Link 
                  to="/kitchen" 
                  className="group bg-gradient-to-br from-pink-50 to-rose-50 border border-pink-200 rounded-2xl p-6 hover:shadow-2xl transition-all duration-300"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="p-3 bg-gradient-to-r from-pink-500 to-rose-500 rounded-xl group-hover:scale-110 transition-transform">
                      <Users className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">Smart Kitchen</h3>
                  </div>
                  <p className="text-gray-600 mb-4">Manage pantry, preferences & cooking history</p>
                  <div className="inline-flex items-center gap-2 text-pink-600 font-semibold">
                    Open Kitchen →
                  </div>
                </Link>
              </div>
            </div>

            {/* Trending Recipes */}
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <TrendingUp className="w-8 h-8 text-orange-500" />
                  <h2 className="text-3xl font-bold text-gray-900">Trending AI Recipes</h2>
                </div>
                <Link to="/trending" className="text-orange-600 hover:text-orange-700 font-semibold">
                  View All →
                </Link>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {trendingRecipes.map((recipe) => (
                  <div key={recipe.id} className="group cursor-pointer">
                    <div className="relative overflow-hidden rounded-xl mb-4">
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10"></div>
                      <img 
                        src={recipe.image} 
                        alt={recipe.name}
                        className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute bottom-4 left-4 z-20">
                        <span className="bg-white/90 backdrop-blur-sm text-gray-900 text-sm font-semibold px-3 py-1 rounded-full">
                          {recipe.category}
                        </span>
                      </div>
                    </div>
                    <h3 className="font-bold text-lg text-gray-900 mb-1">{recipe.name}</h3>
                    <div className="flex items-center text-gray-600 text-sm">
                      <Clock className="w-4 h-4 mr-1" />
                      {recipe.time}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar - unchanged */}
          <div className="space-y-6">
            {/* User Profile Card */}
            <div className="bg-gradient-to-br from-gray-900 to-black rounded-2xl shadow-2xl p-8 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-orange-500/20 to-transparent rounded-full -mr-16 -mt-16"></div>
              <div className="relative z-10">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 bg-gradient-to-r from-orange-500 to-red-500 rounded-full flex items-center justify-center text-2xl">
                    {user?.first_name?.[0] || user?.username?.[0]}
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold">Chef {user?.first_name || user?.username}</h3>
                    <p className="text-gray-300">@{user?.username}</p>
                  </div>
                </div>
                
                <div className="space-y-4 mb-8">
                  <div className="flex justify-between items-center pb-3 border-b border-white/10">
                    <span className="text-gray-300">Email</span>
                    <span className="font-medium">{user?.email}</span>
                  </div>
                  {user?.first_name && (
                    <div className="flex justify-between items-center">
                      <span className="text-gray-300">Full Name</span>
                      <span className="font-medium">{user.first_name} {user.last_name}</span>
                    </div>
                  )}
                </div>
                
                <Link 
                  to="/profile" 
                  className="inline-flex items-center justify-center gap-2 w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-300"
                >
                  <BookOpen className="w-5 h-5" />
                  Complete Chef Profile
                </Link>
              </div>
            </div>

            {/* Cooking Goals */}
            <div className="bg-white rounded-2xl shadow-xl p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Today's Cooking Goals</h3>
              <div className="space-y-4">
                {[
                  { goal: 'Try 1 AI-generated recipe', progress: 0 },
                  { goal: 'Save 3 recipes to favorites', progress: 0 },
                  { goal: 'Use smart substitutions', progress: 0 },
                ].map((item, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">{item.goal}</span>
                      <span className="text-gray-500">{item.progress}/1</span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-orange-500 to-red-500 rounded-full"
                        style={{ width: `${item.progress * 100}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Tips */}
            <div className="bg-gradient-to-br from-orange-50 to-red-50 border border-orange-200 rounded-2xl p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Brain className="w-5 h-5 text-orange-600" />
                AI Cooking Tip
              </h3>
              <p className="text-gray-700 mb-3">
                Try adding a pinch of cinnamon to your tomato-based sauces - AI analysis shows it enhances umami flavors!
              </p>
              <button className="text-sm text-orange-600 hover:text-orange-700 font-semibold">
                More Tips →
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-white mt-16">
        <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <ChefHat className="w-8 h-8 text-orange-500" />
                <span className="text-2xl font-bold">Recipio AI</span>
              </div>
              <p className="text-gray-400">
                AI-powered culinary creativity platform transforming ingredients into masterpieces.
              </p>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4">Features</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/recipes/create" className="hover:text-orange-400">AI Recipe Generator</Link></li>
                <li><button onClick={() => setShowChefGPT(true)} className="hover:text-orange-400">Smart Substitutions</button></li>
                <li><Link to="/recipes" className="hover:text-orange-400">Recipe Database</Link></li>
                <li><Link to="/kitchen" className="hover:text-orange-400">Smart Kitchen</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4">Community</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/community" className="hover:text-orange-400">Chef Network</Link></li>
                <li><Link to="/blog" className="hover:text-orange-400">Cooking Blog</Link></li>
                <li><Link to="/contests" className="hover:text-orange-400">Recipe Contests</Link></li>
                <li><Link to="/support" className="hover:text-orange-400">Help Center</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold mb-4">Stay Updated</h4>
              <p className="text-gray-400 mb-4">Get weekly AI cooking tips and recipes</p>
              <div className="flex gap-2">
                <input 
                  type="email" 
                  placeholder="Your email"
                  className="flex-1 px-4 py-2 rounded-lg bg-gray-800 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-500"
                />
                <button className="px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 rounded-lg font-semibold hover:opacity-90">
                  Subscribe
                </button>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>© {new Date().getFullYear()} Recipio AI. All rights reserved. | AI-powered culinary innovation</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Dashboard;