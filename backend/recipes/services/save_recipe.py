# recipes/services/ai_recipe_service.py
import re
from datetime import datetime
from django.core.files.base import ContentFile
import requests
from io import BytesIO
from PIL import Image
from ..models import Recipe

class AIRecipeSaver:
    """Save AI-generated recipes to database"""
    
    @staticmethod
    def parse_ai_recipe_response(response_text, user, ingredients, ai_model="tinyllama"):
        """Parse AI response and save to database"""
        
        # Extract recipe name
        recipe_name = AIRecipeSaver._extract_recipe_name(response_text)
        
        # Extract ingredients
        ingredients_text = AIRecipeSaver._extract_ingredients(response_text)
        
        # Extract instructions
        instructions = AIRecipeSaver._extract_instructions(response_text)
        
        # Extract time estimates
        prep_time, cook_time = AIRecipeSaver._extract_times(response_text)
        
        # Extract difficulty
        difficulty = AIRecipeSaver._extract_difficulty(response_text)
        
        # Create recipe
        recipe = Recipe.objects.create(
            title=recipe_name or f"AI Recipe with {', '.join(ingredients[:3])}",
            description=f"AI-generated recipe using {', '.join(ingredients)}",
            ingredients=ingredients_text,
            instructions=instructions,
            preparation_time=prep_time or 15,
            cooking_time=cook_time or 30,
            difficulty=difficulty or 'medium',
            category='ai_generated',
            source_type='ai_generated',
            ai_model=ai_model,
            author=user,
            tags="AI,Generated,Quick,Delicious"
        )
        
        # Try to get an image from Unsplash
        AIRecipeSaver._add_recipe_image(recipe, recipe_name or ingredients[0])
        
        return recipe
    
    @staticmethod
    def _extract_recipe_name(text):
        # Look for patterns like "Recipe Name:", "📝 **Recipe Name:**", etc.
        patterns = [
            r'📝\s*\*?\*?Recipe Name:\*?\*?\s*(.+)',
            r'Recipe Name:\s*(.+)',
            r'RECIPE NAME:\s*(.+)',
            r'^([A-Z][a-z\s]+Recipe)',
        ]
        
        for pattern in patterns:
            match = re.search(pattern, text, re.IGNORECASE | re.MULTILINE)
            if match:
                return match.group(1).strip()
        
        # Default
        return "AI Generated Recipe"
    
    @staticmethod
    def _extract_ingredients(text):
        # Look for ingredients section
        lines = text.split('\n')
        ingredients_start = -1
        ingredients_end = -1
        
        for i, line in enumerate(lines):
            if 'ingredient' in line.lower() or '🥘' in line:
                ingredients_start = i
            elif ingredients_start != -1 and ('instruction' in line.lower() or 'step' in line.lower() or '👨‍🍳' in line):
                ingredients_end = i
                break
        
        if ingredients_start != -1:
            if ingredients_end == -1:
                ingredients_end = len(lines)
            
            ingredients_lines = lines[ingredients_start+1:ingredients_end]
            ingredients_text = '\n'.join([
                line.strip().lstrip('•-* ') 
                for line in ingredients_lines 
                if line.strip() and not line.strip().startswith(('Instruction', 'Step', '👨‍🍳'))
            ])
            return ingredients_text
        
        return "Ingredients as per AI recipe"
    
    @staticmethod
    def _extract_instructions(text):
        # Look for instructions section
        lines = text.split('\n')
        instructions_start = -1
        
        for i, line in enumerate(lines):
            if 'instruction' in line.lower() or 'step' in line.lower() or '👨‍🍳' in line:
                instructions_start = i
                break
        
        if instructions_start != -1:
            instructions_lines = lines[instructions_start+1:]
            instructions_text = '\n'.join([
                line.strip().lstrip('1234567890. ') 
                for line in instructions_lines 
                if line.strip()
            ])
            return instructions_text
        
        return "Follow AI instructions"
    
    @staticmethod
    def _extract_times(text):
        prep_time = 15
        cook_time = 30
        
        # Look for time patterns
        time_patterns = [
            r'Prep Time[:\s]*(\d+)\s*min',
            r'Prep.*?(\d+)\s*min',
            r'⏱️.*?Prep.*?(\d+)',
            r'Cook Time[:\s]*(\d+)\s*min',
            r'Cook.*?(\d+)\s*min',
            r'⏱️.*?Cook.*?(\d+)',
            r'Time[:\s]*(\d+)\s*min',
        ]
        
        for pattern in time_patterns:
            match = re.search(pattern, text, re.IGNORECASE)
            if match:
                time_val = int(match.group(1))
                if 'prep' in pattern.lower() or '⏱️' in pattern:
                    prep_time = time_val
                elif 'cook' in pattern.lower():
                    cook_time = time_val
        
        return prep_time, cook_time
    
    @staticmethod
    def _extract_difficulty(text):
        difficulties = ['easy', 'medium', 'hard']
        text_lower = text.lower()
        
        for diff in difficulties:
            if diff in text_lower:
                return diff
        
        return 'medium'
    
    @staticmethod
    def _add_recipe_image(recipe, search_term):
        """Add a random food image from Unsplash"""
        try:
            # Use Unsplash API (free tier)
            response = requests.get(
                f'https://source.unsplash.com/400x300/?{search_term},food,cooking',
                timeout=10
            )
            
            if response.status_code == 200:
                image_name = f"{recipe.id}_{search_term.replace(' ', '_')}.jpg"
                recipe.image.save(image_name, ContentFile(response.content), save=True)
        except:
            pass  # Skip if image can't be fetched