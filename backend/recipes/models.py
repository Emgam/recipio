# recipes/models.py
from django.db import models
from django.conf import settings
class Recipe(models.Model):
    DIFFICULTY_CHOICES = [
        ('easy', 'Easy'),
        ('medium', 'Medium'),
        ('hard', 'Hard'),
    ]
    
    SOURCE_TYPE_CHOICES = [
        ('user', 'User Created'),
        ('ai_generated', 'AI Generated'),
        ('substitution', 'Substitution'),
    ]
    
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    ingredients = models.TextField()
    instructions = models.TextField()
    preparation_time = models.IntegerField(help_text="Time in minutes")
    cooking_time = models.IntegerField(help_text="Time in minutes")
    difficulty = models.CharField(max_length=10, choices=DIFFICULTY_CHOICES, default='medium')
    category = models.CharField(max_length=50, blank=True)
    image = models.ImageField(upload_to='recipes/', blank=True, null=True)
    tags = models.CharField(max_length=200, blank=True)
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='recipes')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    # AI-specific fields
    source_type = models.CharField(max_length=20, choices=SOURCE_TYPE_CHOICES, default='user')
    ai_model = models.CharField(max_length=50, blank=True, null=True)
    original_ingredients = models.TextField(blank=True, null=True)
    substituted_ingredients = models.TextField(blank=True, null=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return self.title
    
    def get_tags_list(self):
        """Return tags as a list"""
        if self.tags:
            return [tag.strip() for tag in self.tags.split(',') if tag.strip()]
        return []
    
    def get_ingredients_list(self):
        """Return ingredients as a list"""
        if self.ingredients:
            return [ing.strip() for ing in self.ingredients.split('\n') if ing.strip()]
        return []
    
    def is_ai_generated(self):
        """Check if recipe is AI generated"""
        return self.source_type in ['ai_generated', 'substitution']


class Favorite(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='favorites')
    recipe = models.ForeignKey(Recipe, on_delete=models.CASCADE, related_name='favorited_by')
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ('user', 'recipe')
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.user.username} - {self.recipe.title}"


class Rating(models.Model):
    RATING_CHOICES = [(i, i) for i in range(1, 6)]
    
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='ratings')
    recipe = models.ForeignKey(Recipe, on_delete=models.CASCADE, related_name='ratings')
    rating = models.IntegerField(choices=RATING_CHOICES)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ('user', 'recipe')
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.user.username} rated {self.recipe.title}: {self.rating}/5"
# Add to recipes/models.py after the existing models

class ChatHistory(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='chat_history')
    message = models.TextField()
    response = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
        verbose_name_plural = 'Chat histories'
    
    def __str__(self):
        return f"{self.user.username} - {self.created_at.strftime('%Y-%m-%d %H:%M')}"


class RecipeHistory(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='recipe_history')
    recipe = models.ForeignKey(Recipe, on_delete=models.CASCADE, null=True)
    viewed_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-viewed_at']
        verbose_name_plural = 'Recipe histories'
    
    def __str__(self):
        return f"{self.user.username} viewed {self.recipe.title}"


class ChefGPTSavedRecipe(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='saved_ai_recipes')
    recipe = models.ForeignKey(Recipe, on_delete=models.CASCADE)
    prompt = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.user.username} - {self.recipe.title}"


class CookingSession(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='cooking_sessions')
    recipe = models.ForeignKey(Recipe, on_delete=models.CASCADE)
    started_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    notes = models.TextField(blank=True)
    
    class Meta:
        ordering = ['-started_at']
    
    def __str__(self):
        return f"{self.user.username} cooking {self.recipe.title}"