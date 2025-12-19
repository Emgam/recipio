import requests
import logging
from django.core.cache import cache
from django.conf import settings

logger = logging.getLogger(__name__)

class ChefGPTFree:
    """
    ChefGPTFree
    - Ingredient substitution
    - Full recipe generation
    """

    def __init__(self):
        self.ollama_url = getattr(
            settings,
            "OLLAMA_URL",
            "http://ollama:11434/api/generate"
        )

        self.model = "phi"

        self.system_prompt = self._get_substitution_prompt()
        self.recipe_prompt = self._get_recipe_prompt()

        self.common_subs = self._get_common_substitutions()

    # ---------------- PROMPTS ---------------- #

    def _get_substitution_prompt(self):
        return """You are ChefGPT, an expert chef specializing in ingredient substitutions.

Rules:
- Always give precise quantities
- Explain why the substitution works
- Be concise and practical
- No storytelling
- No questions back to the user
"""

    def _get_recipe_prompt(self):
        return """You are ChefGPT, a professional chef.

Rules:
- Produce ONE complete recipe
- Include ingredients with quantities
- Include step-by-step instructions
- Include cooking time and difficulty
"""

    # ---------------- LOCAL FALLBACK DATA ---------------- #

    def _get_common_substitutions(self):
        return {
            "egg": [
                "Flax egg: 1 tbsp ground flax + 3 tbsp water",
                "Applesauce: 1/4 cup per egg",
                "Mashed banana: 1/2 banana per egg"
            ],
            "milk": [
                "Oat milk: 1:1",
                "Almond milk: 1:1",
                "Soy milk: 1:1"
            ],
            "butter": [
                "Coconut oil: 3/4 cup per 1 cup butter",
                "Olive oil: 3/4 cup per 1 cup butter"
            ]
        }

    # ---------------- SUBSTITUTION ---------------- #

    def get_substitution(self, user_message, recipe_context="", session_id="default"):
        cache_key = f"chefgpt:sub:{session_id}:{hash(user_message)}"
        cached = cache.get(cache_key)

        if cached:
            return cached, True

        try:
            response = self._call_ollama(self.system_prompt, user_message)
            cache.set(cache_key, response, 86400)
            return response, False
        except Exception as e:
            logger.error(e)
            return self._fallback_substitution(user_message), False

    def _fallback_substitution(self, user_message):
        text = user_message.lower()
        for ingredient, subs in self.common_subs.items():
            if ingredient in text:
                return "\n".join(subs)
        return "No substitution found. Try eggs, milk, or butter."

    # ---------------- RECIPE GENERATION ---------------- #

    def generate_recipe(self, ingredients, cuisine=None, diet=None, meal_type=None):
        user_prompt = f"""
Ingredients: {", ".join(ingredients)}
Cuisine: {cuisine or "Any"}
Diet: {diet or "None"}
Meal type: {meal_type or "Any"}
"""

        try:
            return self._call_ollama(self.recipe_prompt, user_prompt)
        except Exception as e:
            logger.error(e)
            return self._fallback_recipe(ingredients)

    def _fallback_recipe(self, ingredients):
        main = ingredients[0] if ingredients else "ingredient"
        return f"""
Recipe: Simple {main} Dish

Ingredients:
- {main}
- Salt
- Oil

Instructions:
1. Heat oil
2. Cook {main}
3. Season and serve

Time: 20 minutes
Difficulty: Easy
"""

    # ---------------- OLLAMA CALL ---------------- #

    def _call_ollama(self, system_prompt, user_prompt):
        payload = {
            "model": self.model,
            "prompt": f"{system_prompt}\n\nUSER:\n{user_prompt}",
            "stream": False,
            "options": {
                "temperature": 0.4,
                "num_predict": 300
            }
        }

        r = requests.post(self.ollama_url, json=payload, timeout=90)
        r.raise_for_status()
        data = r.json()

        if "response" not in data:
            raise ValueError("Invalid Ollama response")

        return data["response"]
