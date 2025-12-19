from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.core.cache import cache
from django.utils import timezone
from django.db import models
import uuid
from django.views.decorators.csrf import csrf_exempt
import json
from django.http import JsonResponse

@csrf_exempt
def health_check(request):
    return JsonResponse({
        'status': 'healthy',
        'service': 'recipio-backend',
        'timestamp': timezone.now().isoformat()
    })

# Try to import ChefGPTFree service
try:
    from .services.chefgpt_service import ChefGPTFree
    CHEFGPT_AVAILABLE = True
except ImportError:
    CHEFGPT_AVAILABLE = False
    
    # Create mock ChefGPTFree if service doesn't exist
    class ChefGPTFree:
        def __init__(self):
            self.common_subs = {
                'eggs': ['applesauce', 'banana', 'yogurt'],
                'milk': ['almond milk', 'oat milk', 'coconut milk'],
                'butter': ['coconut oil', 'olive oil', 'avocado'],
            }
        
        def get_substitution(self, user_message, recipe_context, session_id):
            return f"I received: '{user_message}'. Try using applesauce instead of eggs.", False


# Import the models from recipes app
from recipes.models import ChatHistory, RecipeHistory, ChefGPTSavedRecipe, CookingSession, Recipe

class ChefGPTChatView(APIView):
    """ChatGPT-like endpoint for recipe advice"""
    permission_classes = [AllowAny]
    
    def post(self, request):
        user_message = request.data.get('message', '').strip()
        session_id = request.data.get('session_id', str(uuid.uuid4()))
        recipe_context = request.data.get('recipe_context', '')
        
        if not user_message:
            return Response(
                {'error': 'Please provide a message'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Initialize ChefGPT
        chef = ChefGPTFree()
        
        # Get response
        response, from_cache = chef.get_substitution(
            user_message, 
            recipe_context, 
            session_id
        )
        
        # Save to history (if user is authenticated)
        if request.user.is_authenticated:
            ChatHistory.objects.create(
                user=request.user,
                message=user_message,
                response=response[:1000]  # Store first 1000 chars
            )
        
        return Response({
            'response': response,
            'session_id': session_id,
            'from_cache': from_cache,
            'model': 'phi',
            'suggested_followups': self._get_followup_questions(user_message)
        })
    
    def _get_followup_questions(self, user_message):
        """Suggest related questions"""
        if 'egg' in user_message.lower():
            return [
                "What about egg substitutes for baking vs cooking?",
                "Can I use aquafaba instead?",
                "What's the best vegan egg replacer?"
            ]
        elif 'milk' in user_message.lower():
            return [
                "Which plant milk is best for coffee?",
                "Can I use water instead of milk?",
                "What about lactose-free options?"
            ]
        return ["Try asking about another ingredient!", "Need recipe ideas?"]


class CommonSubstitutionsView(APIView):
    """Get common substitutions (fast, no AI needed)"""
    permission_classes = [AllowAny]
    
    def get(self, request):
        chef = ChefGPTFree()
        return Response({
            'common_substitutions': chef.common_subs,
            'count': len(chef.common_subs)
        })


class RecipeHistoryView(APIView):
    """Get user's recipe history with filtering"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        # Get query parameters
        limit = int(request.query_params.get('limit', 50))
        
        # Get recipe history
        history = RecipeHistory.objects.filter(user=request.user).order_by('-viewed_at')[:limit]
        
        # Convert to list of dictionaries
        recipes = []
        for item in history:
            recipes.append({
                'id': item.id,
                'recipe_id': item.recipe.id,
                'recipe_title': item.recipe.title,
                'recipe_description': item.recipe.description,
                'viewed_at': item.viewed_at.isoformat(),
            })
        
        return Response({
            'recipes': recipes,
            'count': len(recipes)
        })


class SaveRecipeView(APIView):
    """Save/unsave a recipe"""
    permission_classes = [IsAuthenticated]
    
    def post(self, request, recipe_id):
        try:
            recipe = Recipe.objects.get(id=recipe_id)
            
            if request.data.get('action') == 'unsave':
                ChefGPTSavedRecipe.objects.filter(user=request.user, recipe=recipe).delete()
                message = 'Recipe removed from saved'
                saved = False
            else:
                ChefGPTSavedRecipe.objects.get_or_create(user=request.user, recipe=recipe)
                message = 'Recipe saved successfully'
                saved = True
            
            return Response({
                'success': True,
                'message': message,
                'saved': saved
            })
            
        except Recipe.DoesNotExist:
            return Response({'error': 'Recipe not found'}, status=404)


class MarkCookedView(APIView):
    """Mark a recipe as cooked"""
    permission_classes = [IsAuthenticated]
    
    def post(self, request, recipe_id):
        try:
            recipe = Recipe.objects.get(id=recipe_id)
            
            notes = request.data.get('notes', '')
            
            # Create cooking session record
            session = CookingSession.objects.create(
                user=request.user,
                recipe=recipe,
                notes=notes,
                completed_at=timezone.now()
            )
            
            return Response({
                'success': True,
                'message': 'Recipe marked as cooked',
                'session_id': session.id
            })
            
        except Recipe.DoesNotExist:
            return Response({'error': 'Recipe not found'}, status=404)


class AddRecipeNoteView(APIView):
    """Add notes to a recipe cooking session"""
    permission_classes = [IsAuthenticated]
    
    def post(self, request, recipe_id):
        try:
            recipe = Recipe.objects.get(id=recipe_id)
            note = request.data.get('note', '').strip()
            
            if note:
                # Find the most recent cooking session or create a new one
                session = CookingSession.objects.filter(
                    user=request.user, 
                    recipe=recipe
                ).order_by('-started_at').first()
                
                if not session:
                    session = CookingSession.objects.create(
                        user=request.user,
                        recipe=recipe,
                        notes=note
                    )
                else:
                    if session.notes:
                        session.notes += f"\n--- {timezone.now().strftime('%Y-%m-%d %H:%M')} ---\n{note}"
                    else:
                        session.notes = note
                    session.save()
                
                return Response({
                    'success': True,
                    'message': 'Note added successfully',
                    'note_preview': note[:100] + '...' if len(note) > 100 else note
                })
            else:
                return Response({'error': 'Note cannot be empty'}, status=400)
                
        except Recipe.DoesNotExist:
            return Response({'error': 'Recipe not found'}, status=404)


class RecipeStatisticsView(APIView):
    """Get user's recipe statistics"""
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        user = request.user
        
        total_viewed = RecipeHistory.objects.filter(user=user).count()
        saved_recipes = ChefGPTSavedRecipe.objects.filter(user=user).count()
        cooked_recipes = CookingSession.objects.filter(user=user, completed_at__isnull=False).count()
        
        return Response({
            'statistics': {
                'total_viewed': total_viewed,
                'saved_recipes': saved_recipes,
                'cooked_recipes': cooked_recipes,
                'cooking_rate': f"{(cooked_recipes/total_viewed*100):.1f}%" if total_viewed > 0 else "0%"
            },
            'user': {
                'username': user.username,
                'email': user.email
            }
        })