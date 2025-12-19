# recipes/views.py
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST, require_http_methods
from django.shortcuts import get_object_or_404
import json
from recipes.services.save_recipe import AIRecipeSaver
from rest_framework import generics, permissions, filters, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend

from core_api.services.chefgpt_service import ChefGPTFree
from .models import Recipe, Favorite, Rating
from .serializers import RecipeSerializer, FavoriteSerializer, RatingSerializer

# Recipe List View (for Explore Recipes)
class RecipeListView(generics.ListAPIView):
    serializer_class = RecipeSerializer
    permission_classes = [permissions.AllowAny]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['category', 'difficulty', 'source_type']
    search_fields = ['title', 'description', 'tags', 'ingredients']
    ordering_fields = ['created_at', 'preparation_time', 'cooking_time']
    ordering = ['-created_at']
    
    def get_queryset(self):
        queryset = Recipe.objects.all()
        
        ai_only = self.request.query_params.get('ai_only', '').lower() == 'true'
        if ai_only:
            queryset = queryset.filter(source_type__in=['ai_generated', 'substitution'])
        
        favorites_only = self.request.query_params.get('favorites', '').lower() == 'true'
        if favorites_only and self.request.user.is_authenticated:
            queryset = queryset.filter(favorited_by=self.request.user)
        
        return queryset

# Recipe Detail View
@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([permissions.AllowAny])
def recipe_detail(request, pk):
    """Get, update or delete a recipe"""
    recipe = get_object_or_404(Recipe, pk=pk)
    
    if request.method == 'GET':
        serializer = RecipeSerializer(recipe)
        return Response(serializer.data)
    
    elif request.method == 'PUT':
        if not request.user.is_authenticated or request.user != recipe.author:
            return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)
        
        serializer = RecipeSerializer(recipe, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    elif request.method == 'DELETE':
        if not request.user.is_authenticated or request.user != recipe.author:
            return Response({'error': 'Permission denied'}, status=status.HTTP_403_FORBIDDEN)
        
        recipe.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

# Create Recipe View
@csrf_exempt
@require_POST
def create_recipe(request):
    """Create a new recipe"""
    try:
        if not request.user.is_authenticated:
            return JsonResponse({"error": "Authentication required"}, status=401)
        
        data = json.loads(request.body)
        recipe = Recipe.objects.create(
            title=data.get('title'),
            description=data.get('description', ''),
            ingredients=data.get('ingredients'),
            instructions=data.get('instructions'),
            preparation_time=data.get('preparation_time', 0),
            cooking_time=data.get('cooking_time', 0),
            difficulty=data.get('difficulty', 'medium'),
            category=data.get('category', ''),
            tags=data.get('tags', ''),
            author=request.user,
            source_type='user'
        )
        
        return JsonResponse({
            "success": True,
            "recipe": RecipeSerializer(recipe).data,
            "message": "Recipe created successfully!"
        })
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)

# Toggle Favorite
@api_view(['POST', 'GET'])
@permission_classes([permissions.IsAuthenticated])
def toggle_favorite(request, pk):
    """Toggle favorite status for a recipe"""
    recipe = get_object_or_404(Recipe, pk=pk)
    
    if request.method == 'GET':
        is_favorite = Favorite.objects.filter(user=request.user, recipe=recipe).exists()
        return Response({'is_favorite': is_favorite})
    
    favorite, created = Favorite.objects.get_or_create(user=request.user, recipe=recipe)
    
    if not created:
        favorite.delete()
        return Response({'is_favorite': False, 'message': 'Removed from favorites'})
    
    return Response({'is_favorite': True, 'message': 'Added to favorites'})

# Rate Recipe
@api_view(['POST', 'GET'])
@permission_classes([permissions.IsAuthenticated])
def rate_recipe(request, pk):
    """Rate a recipe"""
    recipe = get_object_or_404(Recipe, pk=pk)
    
    if request.method == 'GET':
        try:
            rating = Rating.objects.get(user=request.user, recipe=recipe)
            return Response({'rating': rating.rating})
        except Rating.DoesNotExist:
            return Response({'rating': None})
    
    rating_value = request.data.get('rating')
    
    if not rating_value or not (1 <= int(rating_value) <= 5):
        return Response({'error': 'Rating must be between 1 and 5'}, status=status.HTTP_400_BAD_REQUEST)
    
    rating, created = Rating.objects.update_or_create(
        user=request.user,
        recipe=recipe,
        defaults={'rating': rating_value}
    )
    
    return Response({
        'success': True,
        'rating': rating.rating,
        'message': 'Rating updated' if not created else 'Rating added'
    })

# My Recipes
@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def my_recipes(request):
    """Get all recipes created by the current user"""
    recipes = Recipe.objects.filter(author=request.user)
    serializer = RecipeSerializer(recipes, many=True)
    return Response(serializer.data)

# My Favorites
@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def my_favorites(request):
    """Get all favorite recipes for the current user"""
    favorites = Favorite.objects.filter(user=request.user)
    recipes = [fav.recipe for fav in favorites]
    serializer = RecipeSerializer(recipes, many=True)
    return Response(serializer.data)

# AI Recipes
@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def ai_recipes(request):
    """Get all AI-generated recipes"""
    recipes = Recipe.objects.filter(source_type__in=['ai_generated', 'substitution'])
    serializer = RecipeSerializer(recipes, many=True)
    return Response(serializer.data)

# AI Recipe Generation View
@csrf_exempt
@require_POST
def generate_recipe(request):
    try:
        data = json.loads(request.body)
        ingredients = data.get("ingredients", [])
        cuisine = data.get("cuisine")
        diet = data.get("diet")
        meal_type = data.get("meal_type")
        
        if not ingredients:
            return JsonResponse({"error": "Ingredients required"}, status=400)
        
        if not request.user.is_authenticated:
            return JsonResponse({"error": "Authentication required"}, status=401)
        
        chef = ChefGPTFree()
        recipe_text = chef.generate_recipe(
            ingredients,
            cuisine=cuisine,
            diet=diet,
            meal_type=meal_type,
        )
        
        # Save to database
        recipe = AIRecipeSaver.parse_ai_recipe_response(
            recipe_text,
            user=request.user,
            ingredients=ingredients,
            ai_model=chef.model
        )
        
        return JsonResponse({
            "success": True,
            "recipe": recipe_text,
            "saved_recipe": RecipeSerializer(recipe).data,
            "message": "Recipe saved to your collection!"
        })
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)

# Substitution Recipe View
@csrf_exempt
@require_POST
def create_substitution_recipe(request):
    """Create a recipe based on ingredient substitution"""
    try:
        data = json.loads(request.body)
        original_ingredient = data.get("original_ingredient")
        substitute = data.get("substitute")
        recipe_context = data.get("recipe_context", "")
        
        if not original_ingredient or not substitute:
            return JsonResponse({"error": "Original ingredient and substitute required"}, status=400)
        
        if not request.user.is_authenticated:
            return JsonResponse({"error": "Authentication required"}, status=401)
        
        chef = ChefGPTFree()
        
        # Get substitution advice
        substitution_text, _ = chef.get_substitution(
            f"Create a recipe using {substitute} instead of {original_ingredient}",
            recipe_context=recipe_context
        )
        
        # Create a substitution recipe
        recipe = Recipe.objects.create(
            title=f"{substitute} Substitution Recipe",
            description=f"Recipe using {substitute} instead of {original_ingredient}. {recipe_context}",
            ingredients=substitution_text,
            instructions=f"1. Use {substitute} instead of {original_ingredient} in your recipe.\n2. Adjust quantities as needed.\n3. Follow standard cooking procedures.",
            preparation_time=10,
            cooking_time=20,
            difficulty='medium',
            category='substitution',
            source_type='substitution',
            original_ingredients=original_ingredient,
            substituted_ingredients=substitute,
            ai_model=chef.model,
            author=request.user,
            tags=f"Substitution,{substitute},{original_ingredient},AI"
        )
        
        return JsonResponse({
            "success": True,
            "substitution_advice": substitution_text,
            "recipe": RecipeSerializer(recipe).data,
            "message": "Substitution recipe saved!"
        })
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)