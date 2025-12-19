from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    DIETARY_PREFERENCES = [
        ('none', 'None'),
        ('vegetarian', 'Vegetarian'),
        ('vegan', 'Vegan'),
        ('gluten_free', 'Gluten-Free'),
        ('dairy_free', 'Dairy-Free'),
        ('keto', 'Keto'),
        ('paleo', 'Paleo'),
    ]

    email = models.EmailField(unique=True)
    profile_picture = models.ImageField(upload_to='profiles/', null=True, blank=True)
    dietary_preference = models.CharField(
        max_length=20,
        choices=DIETARY_PREFERENCES,
        default='none'
    )
    allergies = models.TextField(
        blank=True,
        help_text="List allergies separated by commas"
    )
    bio = models.TextField(blank=True, max_length=500)

    # Profile fields
    first_name = models.CharField(max_length=30, blank=True)
    last_name = models.CharField(max_length=30, blank=True)
    disliked_ingredients = models.TextField(
        blank=True,
        help_text="List disliked ingredients separated by commas"
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def get_allergies_list(self):
        """Convert comma-separated allergies string to list"""
        if self.allergies:
            return [allergy.strip() for allergy in self.allergies.split(',') if allergy.strip()]
        return []

    def get_disliked_ingredients_list(self):
        """Convert comma-separated disliked ingredients string to list"""
        if self.disliked_ingredients:
            return [ingredient.strip() for ingredient in self.disliked_ingredients.split(',') if ingredient.strip()]
        return []
