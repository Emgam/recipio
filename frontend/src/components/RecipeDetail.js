// src/components/RecipeDetail.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  Clock, 
  Users, 
  ChefHat, 
  Star, 
  Bookmark, 
  Share2, 
  Edit,
  Trash2,
  ArrowLeft,
  Flame,
  AlertCircle,
  Sparkles,
  RefreshCw
} from 'lucide-react';

const RecipeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [userRating, setUserRating] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});

  useEffect(() => {
    const fetchRecipe = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('access_token');
        const response = await fetch(`http://localhost:8001/api/recipes/${id}/`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (response.status === 404) {
          navigate('/recipes');
          return;
        }

        if (!response.ok) {
          throw new Error('Failed to fetch recipe');
        }

        const data = await response.json();
        setRecipe(data);
        setEditForm(data);
        
        // Fetch user's rating if logged in
        if (user) {
          fetchUserRating();
          checkIfFavorite();
        }
      } catch (err) {
        setError('Failed to load recipe. Please try again.');
        console.error('Error fetching recipe:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRecipe();
  }, [id, user, navigate]);

  const fetchUserRating = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`http://localhost:8001/api/recipes/${id}/rating/`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.rating) {
          setUserRating(data.rating);
        }
      }
    } catch (err) {
      console.error('Error fetching user rating:', err);
    }
  };

  const checkIfFavorite = async () => {
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`http://localhost:8001/api/recipes/${id}/favorite/`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        setIsFavorite(data.is_favorite);
      }
    } catch (err) {
      console.error('Error checking favorite:', err);
    }
  };

  const handleRating = async (rating) => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`http://localhost:8001/api/recipes/${id}/rate/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ rating })
      });

      if (response.ok) {
        setUserRating(rating);
        // Refresh recipe data to update average rating
        const updatedRecipe = await fetch(`http://localhost:8001/api/recipes/${id}/`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }).then(res => res.json());
        setRecipe(updatedRecipe);
      }
    } catch (err) {
      console.error('Error rating recipe:', err);
    }
  };

  const handleFavorite = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`http://localhost:8001/api/recipes/${id}/favorite/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setIsFavorite(data.is_favorite);
      }
    } catch (err) {
      console.error('Error toggling favorite:', err);
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`http://localhost:8001/api/recipes/${id}/`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(editForm)
      });

      if (response.ok) {
        const updatedRecipe = await response.json();
        setRecipe(updatedRecipe);
        setIsEditing(false);
      }
    } catch (err) {
      console.error('Error updating recipe:', err);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this recipe?')) {
      return;
    }

    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch(`http://localhost:8001/api/recipes/${id}/`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        navigate('/recipes');
      }
    } catch (err) {
      console.error('Error deleting recipe:', err);
    }
  };

  const shareRecipe = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    alert('Recipe link copied to clipboard!');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center">
            <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
          <p className="mt-4 text-gray-600 text-lg">Loading recipe details...</p>
        </div>
      </div>
    );
  }

  if (error || !recipe) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Recipe Not Found</h1>
          <p className="text-gray-600 mb-6">{error || "The recipe you're looking for doesn't exist or has been removed."}</p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={() => navigate('/recipes')}
              className="px-6 py-3 bg-orange-500 text-white font-semibold rounded-lg hover:bg-orange-600"
            >
              Browse Recipes
            </button>
            <button
              onClick={() => navigate('/recipes/generate')}
              className="px-6 py-3 border border-orange-500 text-orange-500 font-semibold rounded-lg hover:bg-orange-50"
            >
              Generate New Recipe
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isAIGenerated = recipe.source_type !== 'user_created';
  const isSubstitution = recipe.source_type === 'substitution';
  const totalTime = (recipe.preparation_time || 0) + (recipe.cooking_time || 0);
  const ingredientsList = recipe.ingredients_list || (Array.isArray(recipe.ingredients) ? recipe.ingredients : []);
  const instructionsList = Array.isArray(recipe.instructions) ? recipe.instructions : 
                         (recipe.instructions ? recipe.instructions.split('\n').filter(i => i.trim()) : []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-white">
      {/* Back Button */}
      <div className="container mx-auto px-4 py-6">
        <button
          onClick={() => navigate('/recipes')}
          className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Recipes
        </button>
      </div>

      {/* Recipe Header */}
      <div className="container mx-auto px-4">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden mb-8">
          {/* Recipe Image */}
          <div className="relative h-96">
            {recipe.image ? (
              <img
                src={recipe.image}
                alt={recipe.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-orange-100 to-red-100 flex items-center justify-center">
                <ChefHat className="w-32 h-32 text-orange-400" />
              </div>
            )}
            
            {/* AI Badge */}
            {isAIGenerated && (
              <div className="absolute top-6 right-6 px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold rounded-full flex items-center gap-2 shadow-lg">
                {isSubstitution ? (
                  <>
                    <RefreshCw className="w-4 h-4" />
                    AI Substitution
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    AI Generated
                  </>
                )}
              </div>
            )}
            
            {/* Actions Overlay */}
            <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end">
              <div>
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/90 backdrop-blur-sm rounded-full mb-2">
                  <ChefHat className="w-4 h-4" />
                  <span className="font-semibold">{recipe.author_name}</span>
                </div>
                <h1 className="text-5xl font-bold text-white drop-shadow-lg">{recipe.title}</h1>
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={shareRecipe}
                  className="p-3 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white"
                  title="Share recipe"
                >
                  <Share2 className="w-6 h-6" />
                </button>
                <button
                  onClick={handleFavorite}
                  className={`p-3 rounded-full ${
                    isFavorite 
                      ? 'bg-red-500 text-white' 
                      : 'bg-white/90 backdrop-blur-sm hover:bg-white'
                  }`}
                  title={isFavorite ? "Remove from favorites" : "Add to favorites"}
                >
                  <Bookmark className={`w-6 h-6 ${isFavorite ? 'fill-current' : ''}`} />
                </button>
              </div>
            </div>
          </div>

          {/* Recipe Info Bar */}
          <div className="p-8 border-b">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center p-4 bg-orange-50 rounded-xl">
                <Clock className="w-8 h-8 text-orange-500 mx-auto mb-2" />
                <div className="font-bold text-lg">Total Time</div>
                <div className="text-gray-600">{totalTime} minutes</div>
              </div>
              
              <div className="text-center p-4 bg-orange-50 rounded-xl">
                <Flame className="w-8 h-8 text-orange-500 mx-auto mb-2" />
                <div className="font-bold text-lg">Difficulty</div>
                <div className="text-gray-600 capitalize">{recipe.difficulty}</div>
              </div>
              
              <div className="text-center p-4 bg-orange-50 rounded-xl">
                <Users className="w-8 h-8 text-orange-500 mx-auto mb-2" />
                <div className="font-bold text-lg">Servings</div>
                <div className="text-gray-600">{recipe.servings || '4'}</div>
              </div>
              
              <div className="text-center p-4 bg-orange-50 rounded-xl">
                <div className="flex items-center justify-center gap-1 mb-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-6 h-6 ${
                        star <= Math.round(recipe.average_rating || 0)
                          ? 'text-yellow-500 fill-current'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <div className="font-bold text-lg">Rating</div>
                <div className="text-gray-600">
                  {recipe.average_rating ? recipe.average_rating.toFixed(1) : 'Not rated'} 
                  {recipe.ratings_count && ` (${recipe.ratings_count})`}
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="p-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column - Description & Ingredients */}
              <div className="lg:col-span-2 space-y-8">
                {/* Description */}
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">About This Recipe</h2>
                  <p className="text-gray-700 text-lg leading-relaxed">{recipe.description}</p>
                </div>

                {/* Tags */}
                {recipe.tags_list && recipe.tags_list.length > 0 && (
                  <div>
                    <h3 className="text-xl font-bold text-gray-900 mb-3">Tags</h3>
                    <div className="flex flex-wrap gap-2">
                      {recipe.tags_list.map((tag, index) => (
                        <span
                          key={index}
                          className="px-4 py-2 bg-gradient-to-r from-orange-100 to-red-100 text-orange-800 font-medium rounded-full"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Ingredients */}
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Ingredients</h2>
                  <div className="bg-gradient-to-br from-orange-50 to-red-50 p-6 rounded-2xl">
                    <ul className="space-y-3">
                      {ingredientsList.map((ingredient, index) => (
                        <li key={index} className="flex items-start">
                          <span className="text-orange-500 mr-3 text-xl">•</span>
                          <span className="text-gray-800 text-lg">{ingredient}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Right Column - Instructions & Actions */}
              <div className="space-y-8">
                {/* Instructions */}
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Instructions</h2>
                  <div className="space-y-6">
                    {instructionsList.map((step, index) => (
                      <div key={index} className="bg-white border border-gray-200 p-6 rounded-2xl shadow-sm">
                        <div className="flex items-start gap-4">
                          <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-full flex items-center justify-center font-bold text-lg">
                            {index + 1}
                          </div>
                          <p className="text-gray-800 text-lg flex-1">{step}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Rating Section */}
                <div className="bg-gradient-to-br from-yellow-50 to-amber-50 p-6 rounded-2xl">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Rate this Recipe</h3>
                  <div className="flex items-center gap-2 mb-4">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        onClick={() => handleRating(star)}
                        className={`text-3xl ${
                          star <= userRating
                            ? 'text-yellow-500 fill-current'
                            : 'text-gray-300 hover:text-yellow-400'
                        }`}
                        disabled={!user}
                      >
                        <Star className="w-8 h-8" />
                      </button>
                    ))}
                  </div>
                  {!user && (
                    <p className="text-sm text-gray-600">
                      <Link to="/login" className="text-orange-600 hover:text-orange-700 font-medium">
                        Login
                      </Link>{' '}
                      to rate this recipe
                    </p>
                  )}
                </div>

                {/* Owner Actions */}
                {user && user.id === recipe.author && (
                  <div className="border-t pt-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">Recipe Actions</h3>
                    <div className="flex gap-3">
                      <button
                        onClick={() => setIsEditing(!isEditing)}
                        className="flex-1 px-4 py-3 bg-blue-500 text-white font-semibold rounded-xl hover:bg-blue-600 flex items-center justify-center gap-2"
                      >
                        <Edit className="w-5 h-5" />
                        {isEditing ? 'Cancel Edit' : 'Edit Recipe'}
                      </button>
                      <button
                        onClick={handleDelete}
                        className="px-4 py-3 bg-red-500 text-white font-semibold rounded-xl hover:bg-red-600"
                        title="Delete recipe"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Edit Form */}
            {isEditing && (
              <div className="mt-8 p-6 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl">
                <h3 className="text-2xl font-bold text-gray-900 mb-6">Edit Recipe</h3>
                <form onSubmit={handleEdit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Recipe Title
                      </label>
                      <input
                        type="text"
                        value={editForm.title || ''}
                        onChange={(e) => setEditForm({...editForm, title: e.target.value})}
                        className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Description
                      </label>
                      <input
                        type="text"
                        value={editForm.description || ''}
                        onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                        className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Ingredients (one per line)
                    </label>
                    <textarea
                      value={editForm.ingredients || ''}
                      onChange={(e) => setEditForm({...editForm, ingredients: e.target.value})}
                      rows="4"
                      className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Instructions (one per line)
                    </label>
                    <textarea
                      value={editForm.instructions || ''}
                      onChange={(e) => setEditForm({...editForm, instructions: e.target.value})}
                      rows="6"
                      className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  
                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-6 py-3 bg-gradient-to-r from-blue-500 to-cyan-500 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-cyan-600"
                    >
                      Save Changes
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecipeDetail;