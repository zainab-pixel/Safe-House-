# Fichier: dashboard/views.py
from django.shortcuts import render
from django.http import JsonResponse
from django.views.decorators.csrf import ensure_csrf_cookie
import Pyro4
import json
from .models import SensorData # Pour lire l'historique SQL si besoin

# Configuration de la connexion au Serveur RPC (Pyro4)
# Assurez-vous que le port correspond à celui de votre serveur_rpc.py (9090)
RPC_URI = "PYRO:safehouse@localhost:9090"

@ensure_csrf_cookie # Important : Envoie le cookie de sécurité au JS
def index(request):
    """
    Rôle : Servir la page HTML principale.
    """
    return render(request, 'index.html')

def api_get_state(request):
    """
    Rôle : API pour que le JavaScript récupère l'état initial (Lumières, Temp, etc.)
    """
    try:
        # 1. Connexion au Serveur RPC
        server = Pyro4.Proxy(RPC_URI)
        
        # 2. Demande l'état complet
        # (Le serveur RPC doit avoir une méthode 'get_all_states')
        data = server.get_all_states()
        
        return JsonResponse({'status': 'success', 'data': data})
    except Exception as e:
        return JsonResponse({'status': 'error', 'message': f"Erreur RPC: {str(e)}"}, status=500)

def api_set_state(request):
    """
    Rôle : API appelée quand on clique sur un bouton (Action)
    """
    if request.method == "POST":
        try:
            # 1. Lire les données envoyées par le JS
            body = json.loads(request.body)
            device_id = body.get('id')   # ex: 'living-light'
            value = body.get('value')    # ex: True ou False
            
            # 2. Envoyer l'ordre au Serveur RPC
            server = Pyro4.Proxy(RPC_URI)
            server.update_device(device_id, value)
            
            return JsonResponse({'status': 'success', 'id': device_id, 'value': value})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=500)
            
    return JsonResponse({'status': 'error', 'message': 'POST required'}, status=400)