# recipes/urls.py
from django.urls import path
from . import views
from .views import RecipeListView

urlpatterns = [
    # Recipes
    path('', RecipeListView.as_view(), name='recipe-list'),
    path('<int:pk>/', views.recipe_detail, name='recipe-detail'),
    path('<int:pk>/favorite/', views.toggle_favorite, name='recipe-favorite'),
    path('<int:pk>/rate/', views.rate_recipe, name='recipe-rate'),
    
    # AI Features
    path('generate/', views.generate_recipe, name='recipe-generate'),
    path('substitution/', views.create_substitution_recipe, name='recipe-substitution'),
    
    # User recipes
    path('my/', views.my_recipes, name='my-recipes'),
    path('favorites/', views.my_favorites, name='my-favorites'),
    path('ai-recipes/', views.ai_recipes, name='ai-recipes'),
]