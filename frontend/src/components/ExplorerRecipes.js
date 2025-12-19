// components/ExploreRecipes.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChefHat, Clock, Star, Filter, Sparkles, Search } from 'lucide-react';
import RecipeCard from './RecipeCard';

const ExploreRecipes = () => {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: '',
    difficulty: '',
    source_type: '',
    search: '',
    ai_only: false
  });
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchRecipes();
    fetchCategories();
  }, [filters]);

  const fetchRecipes = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (filters.category) queryParams.append('category', filters.category);
      if (filters.difficulty) queryParams.append('difficulty', filters.difficulty);
      if (filters.source_type) queryParams.append('source_type', filters.source_type);
      if (filters.search) queryParams.append('search', filters.search);
      if (filters.ai_only) queryParams.append('ai_only', 'true');
      
      const response = await fetch(`/api/recipes/?${queryParams}`);
      const data = await response.json();
      setRecipes(data);
    } catch (error) {
      console.error('Error fetching recipes:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/recipes/categories/');
      const data = await response.json();
      setCategories(data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      category: '',
      difficulty: '',
      source_type: '',
      search: '',
      ai_only: false
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-orange-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-600 to-red-600 text-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold">Explore Recipes</h1>
              <p className="text-orange-100 mt-2">
                Discover amazing recipes from our community and AI
              </p>
            </div>
            <Link
              to="/recipes/generate"
              className="flex items-center gap-2 bg-white text-orange-600 px-6 py-3 rounded-xl font-semibold hover:bg-orange-50 transition-colors"
            >
              <Sparkles className="w-5 h-5" />
              Generate AI Recipe
            </Link>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Filters
            </h2>
            <button
              onClick={clearFilters}
              className="text-sm text-orange-600 hover:text-orange-700"
            >
              Clear All
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search Recipes
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search recipes..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  className="pl-10 w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category
              </label>
              <select
                value={filters.category}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                <option value="">All Categories</option>
                {categories.map(cat => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Difficulty */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Difficulty
              </label>
              <select
                value={filters.difficulty}
                onChange={(e) => handleFilterChange('difficulty', e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                <option value="">Any Difficulty</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>

            {/* Source Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Source
              </label>
              <select
                value={filters.source_type}
                onChange={(e) => handleFilterChange('source_type', e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                <option value="">All Sources</option>
                <option value="user_created">User Created</option>
                <option value="ai_generated">AI Generated</option>
                <option value="substitution">Substitution Recipes</option>
              </select>
            </div>
          </div>

          {/* AI Only Toggle */}
          <div className="mt-4 flex items-center">
            <input
              type="checkbox"
              id="ai_only"
              checked={filters.ai_only}
              onChange={(e) => handleFilterChange('ai_only', e.target.checked)}
              className="mr-2 h-5 w-5 text-orange-600 rounded focus:ring-orange-500"
            />
            <label htmlFor="ai_only" className="text-gray-700">
              Show only AI-generated recipes
            </label>
          </div>
        </div>

        {/* Recipes Grid */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
            <p className="mt-4 text-gray-600">Loading recipes...</p>
          </div>
        ) : recipes.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl shadow">
            <ChefHat className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700">No recipes found</h3>
            <p className="text-gray-500 mt-2">Try adjusting your filters or create a new recipe!</p>
            <Link
              to="/recipes/generate"
              className="inline-block mt-4 px-6 py-3 bg-orange-600 text-white rounded-xl hover:bg-orange-700"
            >
              Generate AI Recipe
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recipes.map(recipe => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ExploreRecipes;