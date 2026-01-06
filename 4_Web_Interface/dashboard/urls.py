# Fichier: dashboard/urls.py
from django.urls import path
from . import views

urlpatterns = [
    # La page d'accueil (votre interface)
    path('', views.index, name='home'),
    
    # Les API pour le JavaScript (AJAX)
    path('api/state/', views.api_get_state, name='api_get_state'),
    path('api/set_state/', views.api_set_state, name='api_set_state'),
]