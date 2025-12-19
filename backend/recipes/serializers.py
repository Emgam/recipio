# recipes/serializers.py
from rest_framework import serializers
from .models import Recipe, Favorite, Rating

class RecipeSerializer(serializers.ModelSerializer):
    author = serializers.ReadOnlyField(source='author.username')
    author_name = serializers.SerializerMethodField()
    favorites_count = serializers.SerializerMethodField()
    average_rating = serializers.SerializerMethodField()
    is_ai_generated = serializers.SerializerMethodField()
    tags_list = serializers.SerializerMethodField()
    ingredients_list = serializers.SerializerMethodField()
    
    class Meta:
        model = Recipe
        fields = [
            'id', 'title', 'description', 'ingredients', 'instructions',
            'preparation_time', 'cooking_time', 'difficulty', 'category',
            'image', 'tags', 'author', 'author_name', 'created_at', 'updated_at',
            'favorites_count', 'average_rating', 'source_type', 'ai_model',
            'original_ingredients', 'substituted_ingredients', 'is_ai_generated',
            'tags_list', 'ingredients_list'
        ]
        read_only_fields = ['author', 'created_at', 'updated_at']
    
    def get_author_name(self, obj):
        if obj.author.first_name:
            return f"{obj.author.first_name} {obj.author.last_name}"
        return obj.author.username
    
    def get_favorites_count(self, obj):
        return obj.favorited_by.count()
    
    def get_average_rating(self, obj):
        ratings = obj.ratings.all()
        if ratings:
            return sum(r.rating for r in ratings) / len(ratings)
        return 0
    
    def get_is_ai_generated(self, obj):
        return obj.source_type in ['ai_generated', 'substitution']
    
    def get_tags_list(self, obj):
        if obj.tags:
            return [tag.strip() for tag in obj.tags.split(',') if tag.strip()]
        return []
    
    def get_ingredients_list(self, obj):
        if obj.ingredients:
            return [ing.strip() for ing in obj.ingredients.split('\n') if ing.strip()]
        return []

class RecipeDetailSerializer(RecipeSerializer):
    """Extended serializer for detailed recipe view"""
    pass

class FavoriteSerializer(serializers.ModelSerializer):
    recipe_title = serializers.ReadOnlyField(source='recipe.title')
    
    class Meta:
        model = Favorite
        fields = ['id', 'user', 'recipe', 'recipe_title', 'created_at']
        read_only_fields = ['created_at']

class RatingSerializer(serializers.ModelSerializer):
    username = serializers.ReadOnlyField(source='user.username')
    recipe_title = serializers.ReadOnlyField(source='recipe.title')
    
    class Meta:
        model = Rating
        fields = ['id', 'user', 'username', 'recipe', 'recipe_title', 'rating', 'created_at']
        read_only_fields = ['created_at']