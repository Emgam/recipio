// components/RecipeHistory.jsx
import React, { useState, useEffect } from 'react';
import { Bookmark, Clock, ChefHat, Star, Filter, Search, Calendar } from 'lucide-react';

const RecipeHistory = () => {
  const [recipes, setRecipes] = useState([]);
  const [stats, setStats] = useState({});
  const [filters, setFilters] = useState({
    saved: false,
    cooked: false,
    cuisine: '',
    difficulty: ''
  });

  useEffect(() => {
    fetchRecipes();
    fetchStats();
  }, [filters]);

  const fetchRecipes = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const params = new URLSearchParams();
      if (filters.saved) params.append('saved', 'true');
      if (filters.cooked) params.append('cooked', 'true');
      if (filters.cuisine) params.append('cuisine', filters.cuisine);
      if (filters.difficulty) params.append('difficulty', filters.difficulty);
      
      const response = await fetch(`/api/recipes/history/?${params}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setRecipes(data.recipes || []);
    } catch (error) {
      console.error('Error fetching recipes:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch('/api/recipes/statistics/', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      setStats(data.statistics || {});
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const saveRecipe = async (recipeId, save) => {
    try {
      const token = localStorage.getItem('access_token');
      await fetch(`/api/recipes/${recipeId}/save/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ action: save ? 'save' : 'unsave' })
      });
      fetchRecipes(); // Refresh
    } catch (error) {
      console.error('Error saving recipe:', error);
    }
  };

  return (
    <div className="p-4">
      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-r from-orange-100 to-red-100 p-4 rounded-xl">
          <div className="flex items-center gap-3">
            <ChefHat className="w-6 h-6 text-orange-600" />
            <div>
              <p className="text-sm text-gray-600">Total Recipes</p>
              <p className="text-2xl font-bold">{stats.total_recipes || 0}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-green-100 to-emerald-100 p-4 rounded-xl">
          <div className="flex items-center gap-3">
            <Bookmark className="w-6 h-6 text-green-600" />
            <div>
              <p className="text-sm text-gray-600">Saved</p>
              <p className="text-2xl font-bold">{stats.saved_recipes || 0}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-blue-100 to-cyan-100 p-4 rounded-xl">
          <div className="flex items-center gap-3">
            <Calendar className="w-6 h-6 text-blue-600" />
            <div>
              <p className="text-sm text-gray-600">Cooked</p>
              <p className="text-2xl font-bold">{stats.cooked_recipes || 0}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-purple-100 to-pink-100 p-4 rounded-xl">
          <div className="flex items-center gap-3">
            <Star className="w-6 h-6 text-purple-600" />
            <div>
              <p className="text-sm text-gray-600">Cooking Rate</p>
              <p className="text-2xl font-bold">{stats.cooking_rate || '0%'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl shadow mb-6">
        <div className="flex flex-wrap gap-4">
          <button
            onClick={() => setFilters({...filters, saved: !filters.saved})}
            className={`px-4 py-2 rounded-lg flex items-center gap-2 ${filters.saved ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-700'}`}
          >
            <Bookmark className="w-4 h-4" />
            Saved Only
          </button>
          
          <button
            onClick={() => setFilters({...filters, cooked: !filters.cooked})}
            className={`px-4 py-2 rounded-lg flex items-center gap-2 ${filters.cooked ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}
          >
            <Calendar className="w-4 h-4" />
            Cooked Only
          </button>
          
          <select
            value={filters.cuisine}
            onChange={(e) => setFilters({...filters, cuisine: e.target.value})}
            className="border rounded-lg p-2"
          >
            <option value="">All Cuisines</option>
            <option value="Italian">Italian</option>
            <option value="Mexican">Mexican</option>
            <option value="Asian">Asian</option>
            <option value="Indian">Indian</option>
          </select>
          
          <select
            value={filters.difficulty}
            onChange={(e) => setFilters({...filters, difficulty: e.target.value})}
            className="border rounded-lg p-2"
          >
            <option value="">All Difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>
      </div>

      {/* Recipe List */}
      <div className="space-y-4">
        {recipes.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <ChefHat className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p>No recipe history yet.</p>
            <p className="text-sm">Ask ChefGPT for recipe recommendations!</p>
          </div>
        ) : (
          recipes.map((recipe) => (
            <div key={recipe.id} className="bg-white rounded-xl shadow p-4 hover:shadow-lg transition-shadow">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="text-xl font-bold text-gray-800">{recipe.recipe_name}</h3>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-sm text-gray-500">{recipe.cuisine}</span>
                    <span className="px-2 py-1 bg-gray-100 rounded-full text-xs">{recipe.difficulty}</span>
                    <span className="text-sm text-gray-500"><Clock className="w-3 h-3 inline mr-1" />{recipe.cooking_time}</span>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <button
                    onClick={() => saveRecipe(recipe.id, !recipe.saved)}
                    className={`p-2 rounded-lg ${recipe.saved ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-gray-500'}`}
                  >
                    <Bookmark className="w-5 h-5" fill={recipe.saved ? 'currentColor' : 'none'} />
                  </button>
                  
                  {recipe.rating && (
                    <div className="flex items-center gap-1 px-3 py-1 bg-yellow-50 rounded-lg">
                      <Star className="w-4 h-4 text-yellow-500" fill="currentColor" />
                      <span className="font-semibold">{recipe.rating}</span>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="mb-4">
                <h4 className="font-semibold text-gray-700 mb-2">Ingredients Used:</h4>
                <div className="flex flex-wrap gap-2">
                  {recipe.ingredients_used.slice(0, 5).map((ing, idx) => (
                    <span key={idx} className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm">
                      {ing}
                    </span>
                  ))}
                  {recipe.ingredients_used.length > 5 && (
                    <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm">
                      +{recipe.ingredients_used.length - 5} more
                    </span>
                  )}
                </div>
              </div>
              
              <div className="flex justify-between items-center text-sm text-gray-500">
                <span>Created: {new Date(recipe.created_at).toLocaleDateString()}</span>
                <div className="flex gap-4">
                  {recipe.saved && <span className="text-orange-600">★ Saved</span>}
                  {recipe.cooked && <span className="text-green-600">✓ Cooked</span>}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default RecipeHistory;