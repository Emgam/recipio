from django.urls import path, include
from .views import RegisterAPI, LoginAPI, UserAPI, ProfileUpdateAPI, user_profile_detail
from knox import views as knox_views

urlpatterns = [
    path('auth/register/', RegisterAPI.as_view()),
    path('auth/login/', LoginAPI.as_view()),
    path('auth/user/', UserAPI.as_view()),
    path('auth/logout/', knox_views.LogoutView.as_view(), name='knox_logout'),
    path('auth/logoutall/', knox_views.LogoutAllView.as_view(), name='knox_logoutall'),
    
    # Profile endpoints
    path('profile/', user_profile_detail, name='user-profile'),
    path('profile/update/', ProfileUpdateAPI.as_view(), name='profile-update'),
]