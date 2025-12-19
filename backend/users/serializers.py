from rest_framework import serializers
from django.contrib.auth import authenticate
from .models import User

class UserSerializer(serializers.ModelSerializer):
    allergies_list = serializers.SerializerMethodField()
    disliked_ingredients_list = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = (
            'id',
            'email',
            'first_name',
            'last_name',
            'profile_picture',
            'dietary_preference',
            'allergies',
            'allergies_list',
            'disliked_ingredients',
            'disliked_ingredients_list',
            'bio',
            'created_at',
            'updated_at'
        )
        read_only_fields = ('id', 'created_at', 'updated_at')

    def get_allergies_list(self, obj):
        return obj.get_allergies_list()

    def get_disliked_ingredients_list(self, obj):
        return obj.get_disliked_ingredients_list()


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ('username', 'email', 'password', 'first_name', 'last_name')

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', ''),
        )
        return user


class LoginSerializer(serializers.Serializer):
    # Use EmailField for proper email validation
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, style={'input_type': 'password'})

    def validate(self, data):
        email = data.get('email')
        password = data.get('password')

        # Check if both fields are provided
        if not email or not password:
            raise serializers.ValidationError('Must include "email" and "password".')

        try:
            # Get user by email
            user_obj = User.objects.get(email=email)
            
            # Authenticate using username (Django's default auth backend uses username)
            user = authenticate(
                request=self.context.get('request'),
                username=user_obj.username,
                password=password
            )
            
            # If authentication failed
            if not user:
                raise serializers.ValidationError('Invalid email or password.')
            
            # Check if user is active
            if not user.is_active:
                raise serializers.ValidationError('User account is disabled.')
                
        except User.DoesNotExist:
            raise serializers.ValidationError('Invalid email or password.')

        data['user'] = user
        return data


class ProfileUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('first_name', 'last_name', 'email', 'profile_picture', 
                 'dietary_preference', 'allergies', 'disliked_ingredients', 'bio')
    
    def update(self, instance, validated_data):
        # Update user fields
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        return instance