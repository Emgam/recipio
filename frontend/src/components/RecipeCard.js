
import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Star, ChefHat, Sparkles, RefreshCw } from 'lucide-react';

const RecipeCard = ({ recipe }) => {
  const isAIGenerated = recipe.source_type !== 'user_created';
  const isSubstitution = recipe.source_type === 'substitution';

  return (
    <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300">
      {/* Recipe Image */}
      <div className="relative h-48 overflow-hidden">
        {recipe.image ? (
          <img
            src={recipe.image}
            alt={recipe.title}
            className="w-full h-full object-cover hover:scale-110 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-orange-100 to-red-100 flex items-center justify-center">
            <ChefHat className="w-16 h-16 text-orange-400" />
          </div>
        )}
        
        {/* AI Badge */}
        {isAIGenerated && (
          <div className="absolute top-3 right-3 px-3 py-1 bg-gradient-to-r from-purple-600 to-blue-600 text-white text-sm font-semibold rounded-full flex items-center gap-1">
            {isSubstitution ? (
              <>
                <RefreshCw className="w-3 h-3" />
                Substitution
              </>
            ) : (
              <>
                <Sparkles className="w-3 h-3" />
                AI Generated
              </>
            )}
          </div>
        )}
        
        {/* Category Badge */}
        <div className="absolute bottom-3 left-3 px-3 py-1 bg-white/90 backdrop-blur-sm text-gray-900 text-sm font-semibold rounded-full">
          {recipe.category.replace('_', ' ').toUpperCase()}
        </div>
      </div>

      {/* Recipe Content */}
      <div className="p-6">
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-xl font-bold text-gray-900 line-clamp-1">
            {recipe.title}
          </h3>
          {recipe.average_rating > 0 && (
            <div className="flex items-center gap-1 text-amber-600">
              <Star className="w-4 h-4 fill-current" />
              <span className="font-semibold">{recipe.average_rating.toFixed(1)}</span>
            </div>
          )}
        </div>

        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {recipe.description}
        </p>

        {/* Recipe Meta */}
        <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>{recipe.preparation_time + recipe.cooking_time} min</span>
            </div>
            <span className="capitalize">{recipe.difficulty}</span>
          </div>
          
          <div className="text-sm">
            by <span className="font-semibold">{recipe.author_name}</span>
          </div>
        </div>

        {/* Tags */}
        {recipe.tags_list && recipe.tags_list.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {recipe.tags_list.slice(0, 3).map((tag, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3">
          <Link
            to={`/recipes/${recipe.id}`}
            className="flex-1 text-center px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white font-semibold rounded-lg hover:from-orange-600 hover:to-red-600 transition-all"
          >
            View Recipe
          </Link>
          
          <button className="px-3 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
            <Star className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default RecipeCard;