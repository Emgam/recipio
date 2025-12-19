
from django.urls import path
from . import views

urlpatterns = [
    path('chefgpt/chat/', views.ChefGPTChatView.as_view(), name='chefgpt-chat'),
    path('chefgpt/common-subs/', views.CommonSubstitutionsView.as_view(), name='common-subs'),
    path('recipes/history/', views.RecipeHistoryView.as_view(), name='recipe_history'),
    path('recipes/<int:recipe_id>/save/', views.SaveRecipeView.as_view(), name='save_recipe'),
    path('recipes/<int:recipe_id>/cook/', views.MarkCookedView.as_view(), name='mark_cooked'),
    path('recipes/<int:recipe_id>/note/', views.AddRecipeNoteView.as_view(), name='add_note'),
    path('recipes/statistics/', views.RecipeStatisticsView.as_view(), name='recipe_stats'),
    path('health/', views.health_check, name='health-check'),
]