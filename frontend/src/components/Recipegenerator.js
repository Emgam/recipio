import React, { useState } from 'react';
import { ChefHat, Plus, X, Sparkles, Clock, Users } from 'lucide-react';

const RecipeGenerator = () => {
  const [ingredients, setIngredients] = useState(['']);
  const [cuisine, setCuisine] = useState('');
  const [diet, setDiet] = useState('');
  const [loading, setLoading] = useState(false);
  const [recipe, setRecipe] = useState(null);
  const [error, setError] = useState('');

  const addIngredient = () => {
    setIngredients([...ingredients, '']);
  };

  const removeIngredient = (index) => {
    if (ingredients.length > 1) {
      const newIngredients = [...ingredients];
      newIngredients.splice(index, 1);
      setIngredients(newIngredients);
    }
  };

  const updateIngredient = (index, value) => {
    const newIngredients = [...ingredients];
    newIngredients[index] = value;
    setIngredients(newIngredients);
  };

  const generateRecipe = async () => {
    const validIngredients = ingredients.filter(i => i.trim() !== '');
    if (validIngredients.length === 0) {
      setError('Please add at least one ingredient');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const response = await fetch('http://localhost:8001/api/recipes/generate/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify({
          ingredients: validIngredients,
          cuisine: cuisine || null,
          diet: diet || null
        })
      });

      const data = await response.json();
      
      if (data.success) {
        setRecipe(data);
      } else {
        setError(data.error || 'Failed to generate recipe');
      }
    } catch (err) {
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const dietOptions = ['None', 'Vegetarian', 'Vegan', 'Gluten-Free', 'Dairy-Free', 'Keto', 'Paleo'];
  const cuisineOptions = ['Any', 'Italian', 'Mexican', 'Chinese', 'Indian', 'Japanese', 'Mediterranean', 'American'];

  return (
    <div className="bg-white rounded-2xl shadow-xl p-8 max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <div className="p-3 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl">
          <ChefHat className="w-8 h-8 text-white" />
        </div>
        <div>
          <h2 className="text-3xl font-bold text-gray-900">AI Recipe Generator</h2>
          <p className="text-gray-600">Create unique recipes from your ingredients</p>
        </div>
      </div>

      {/* Input Section */}
      <div className="space-y-6 mb-8">
        {/* Ingredients Input */}
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-orange-500" />
            Your Ingredients
          </h3>
          <div className="space-y-3">
            {ingredients.map((ingredient, index) => (
              <div key={index} className="flex gap-2">
                <input
                  type="text"
                  value={ingredient}
                  onChange={(e) => updateIngredient(index, e.target.value)}
                  placeholder="e.g., 2 chicken breasts, 3 tomatoes, 1 onion..."
                  className="flex-1 p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
                <button
                  onClick={() => removeIngredient(index)}
                  disabled={ingredients.length <= 1}
                  className="p-3 text-red-500 hover:bg-red-50 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>
          <button
            onClick={addIngredient}
            className="mt-3 inline-flex items-center gap-2 px-4 py-2 text-orange-600 hover:text-orange-700 font-semibold"
          >
            <Plus className="w-4 h-4" />
            Add Another Ingredient
          </button>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Cuisine Style (Optional)
            </label>
            <select
              value={cuisine}
              onChange={(e) => setCuisine(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            >
              {cuisineOptions.map((opt) => (
                <option key={opt} value={opt === 'Any' ? '' : opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Dietary Preference (Optional)
            </label>
            <select
              value={diet}
              onChange={(e) => setDiet(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            >
              {dietOptions.map((opt) => (
                <option key={opt} value={opt === 'None' ? '' : opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl">
            {error}
          </div>
        )}

        <button
          onClick={generateRecipe}
          disabled={loading || ingredients.every(i => !i.trim())}
          className="w-full py-4 bg-gradient-to-r from-orange-500 to-red-500 text-white font-bold rounded-xl hover:from-orange-600 hover:to-red-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-3"
        >
          {loading ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Generating Recipe...
            </>
          ) : (
            <>
              <ChefHat className="w-5 h-5" />
              Generate AI Recipe
            </>
          )}
        </button>
      </div>

      {/* Recipe Display */}
      {recipe && (
        <div className="mt-8 p-6 bg-gradient-to-br from-orange-50 to-red-50 border border-orange-200 rounded-2xl">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="text-2xl font-bold text-gray-900">{recipe.parsed_data?.recipe_name || 'AI Generated Recipe'}</h3>
              <p className="text-gray-600 mt-2">{recipe.parsed_data?.description || ''}</p>
            </div>
            <button
              onClick={() => navigator.clipboard.writeText(recipe.recipe)}
              className="px-4 py-2 bg-white border border-orange-300 text-orange-600 rounded-xl hover:bg-orange-50"
            >
              Copy Recipe
            </button>
          </div>

          {/* Recipe Details */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-white p-4 rounded-xl text-center">
              <Clock className="w-6 h-6 text-orange-500 mx-auto mb-2" />
              <div className="font-semibold">Prep Time</div>
              <div className="text-sm text-gray-600">15 min</div>
            </div>
            <div className="bg-white p-4 rounded-xl text-center">
              <Clock className="w-6 h-6 text-orange-500 mx-auto mb-2" />
              <div className="font-semibold">Cook Time</div>
              <div className="text-sm text-gray-600">30 min</div>
            </div>
            <div className="bg-white p-4 rounded-xl text-center">
              <Users className="w-6 h-6 text-orange-500 mx-auto mb-2" />
              <div className="font-semibold">Serves</div>
              <div className="text-sm text-gray-600">4</div>
            </div>
          </div>

          {/* Ingredients & Instructions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h4 className="text-lg font-bold text-gray-900 mb-4">Ingredients</h4>
              <ul className="space-y-2">
                {recipe.parsed_data?.ingredients?.map((ing, idx) => (
                  <li key={idx} className="flex items-start">
                    <span className="text-orange-500 mr-2">•</span>
                    <span>{ing}</span>
                  </li>
                )) || recipe.recipe.match(/- .+/g)?.map((line, idx) => (
                  <li key={idx} className="flex items-start">
                    <span className="text-orange-500 mr-2">•</span>
                    <span>{line.replace('- ', '')}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-lg font-bold text-gray-900 mb-4">Instructions</h4>
              <ol className="space-y-3 list-decimal pl-5">
                {recipe.parsed_data?.instructions?.map((step, idx) => (
                  <li key={idx} className="pl-2">
                    {step}
                  </li>
                )) || recipe.recipe.match(/\d+\. .+/g)?.map((line, idx) => (
                  <li key={idx} className="pl-2">
                    {line.replace(/^\d+\.\s*/, '')}
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Tags */}
          {recipe.parsed_data?.tags?.length > 0 && (
            <div className="mt-6 pt-6 border-t border-orange-200">
              <div className="flex flex-wrap gap-2">
                {recipe.parsed_data.tags.map((tag, idx) => (
                  <span key={idx} className="px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default RecipeGenerator;
