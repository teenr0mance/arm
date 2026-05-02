# support/serializers.py
from rest_framework import serializers
from .models import Client, Equipment, Ticket, Comment, KnowledgeArticle

class ClientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Client
        fields = '__all__'

class EquipmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Equipment
        fields = '__all__'

class TicketSerializer(serializers.ModelSerializer):
    class Meta:
        model = Ticket
        fields = '__all__'

class TicketListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Ticket
        fields = ['id', 'title', 'status', 'priority', 'client', 'created_at', 'deadline', 'sla_status']

class CommentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Comment
        fields = '__all__'

class KnowledgeArticleSerializer(serializers.ModelSerializer):
    class Meta:
        model = KnowledgeArticle
        fields = '__all__'

class DashboardStatsSerializer(serializers.Serializer):
    total_tickets = serializers.IntegerField()
    open_tickets = serializers.IntegerField()
    overdue_tickets = serializers.IntegerField()
    avg_resolution_time = serializers.FloatField()
    tickets_by_status = serializers.DictField()
    tickets_by_category = serializers.DictField()
    recent_tickets = TicketListSerializer(many=True)