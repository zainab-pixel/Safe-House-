from django.db import models

# Modèle pour lire la table 'SensorData' de SQL Server
class SensorData(models.Model):
    # Les champs doivent correspondre EXACTEMENT à vos colonnes SQL
    sensor_type = models.CharField(max_length=50)
    value_float = models.FloatField(null=True, blank=True)
    value_string = models.CharField(max_length=50, null=True, blank=True)
    zone = models.CharField(max_length=50)
    timestamp = models.DateTimeField() 

    class Meta:
        managed = False  # IMPORTANT : Django ne modifiera pas votre table SQL Server
        db_table = 'SensorData' # Le nom exact de la table dans SQL Server
        ordering = ['-timestamp'] # Trie par date (le plus récent en premier)

    def __str__(self):
        return f"{self.sensor_type}: {self.value_float or self.value_string}"

# Modèle pour lire la table 'EventLogs' de SQL Server
class EventLogs(models.Model):
    event_type = models.CharField(max_length=50)
    description = models.CharField(max_length=255)
    timestamp = models.DateTimeField()

    class Meta:
        managed = False
        db_table = 'EventLogs'
        ordering = ['-timestamp']