from rest_framework import viewsets, permissions, status, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Count, Q, Avg, F
from django.utils import timezone
from datetime import timedelta

from .models import Client, Equipment, Ticket, Comment, KnowledgeArticle
from .serializers import (
    ClientSerializer, EquipmentSerializer, TicketSerializer,
    CommentSerializer, KnowledgeArticleSerializer, TicketListSerializer,
    DashboardStatsSerializer
)

class ClientViewSet(viewsets.ModelViewSet):
    queryset = Client.objects.all().order_by('-registration_date')
    serializer_class = ClientSerializer
    permission_classes = [permissions.AllowAny]  
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    search_fields = ['contract_number', 'full_name', 'phone', 'address']
    filterset_fields = ['is_active', 'contract_type']
    
    def get_queryset(self):
        """Добавляем аннотацию счетчика активных тикетов"""
        queryset = super().get_queryset()
        return queryset.annotate(
            active_tickets_count=Count('tickets', filter=Q(tickets__status__in=['new', 'in_progress']))
        )
    
    @action(detail=True, methods=['get'])
    def tickets(self, request, pk=None):
        """Получить все тикеты клиента"""
        client = self.get_object()
        tickets = client.tickets.all().order_by('-created_at')
        serializer = TicketListSerializer(tickets, many=True)
        return Response(serializer.data)

class EquipmentViewSet(viewsets.ModelViewSet):
    """ViewSet для оборудования"""
    queryset = Equipment.objects.all().select_related('client')
    serializer_class = EquipmentSerializer
    permission_classes = [permissions.AllowAny] 
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    search_fields = ['serial_number', 'mac_address', 'model', 'client__full_name']
    filterset_fields = ['equipment_type', 'status', 'client']

class TicketViewSet(viewsets.ModelViewSet):
    """ViewSet для тикетов (основной функционал)"""
    queryset = Ticket.objects.all().select_related(
        'client', 'equipment', 'created_by', 'assignee'
    ).order_by('-created_at')
    
    permission_classes = [permissions.AllowAny] 
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'description', 'client__full_name', 'client__contract_number']
    filterset_fields = ['status', 'priority', 'category', 'sla_status', 'assignee']
    ordering_fields = ['created_at', 'updated_at', 'deadline', 'priority']
    
    def get_serializer_class(self):
        """Используем разные сериализаторы для списка и деталей"""
        if self.action == 'list':
            return TicketListSerializer
        return TicketSerializer
    
    def get_queryset(self):
        """Фильтрация по текущему пользователю и поиск"""
        queryset = super().get_queryset()
        
        # Фильтр по статусу SLA
        sla_status = self.request.query_params.get('sla_status', None)
        if sla_status:
            queryset = queryset.filter(sla_status=sla_status)
        
        # Фильтр по просроченным
        overdue = self.request.query_params.get('overdue', None)
        if overdue == 'true':
            queryset = queryset.filter(deadline__lt=timezone.now())
        
        return queryset
    
    @action(detail=True, methods=['post'])
    def add_comment(self, request, pk=None):
        """Добавить комментарий к тикету"""
        ticket = self.get_object()
        serializer = CommentSerializer(data=request.data)
        
        if serializer.is_valid():
            # Для демо используем первого пользователя или None
            from django.contrib.auth.models import User
            user = User.objects.first() if User.objects.exists() else None
            serializer.save(ticket=ticket, author=user)
            
            # Если это первый ответ - фиксируем время
            if not ticket.first_response_at:
                ticket.first_response_at = timezone.now()
                ticket.save()
            
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
    @action(detail=True, methods=['get'])
    def comments(self, request, pk=None):
        """Получить все комментарии тикета"""
        ticket = self.get_object()
        comments = ticket.comments.all()
        serializer = CommentSerializer(comments, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def check_line(self, request, pk=None):
        """Эмуляция проверки линии (интеграция с OLT)"""
        ticket = self.get_object()
        
        # Эмуляция ответа от OLT
        olt_response = {
            'success': True,
            'data': {
                'line_status': 'active',
                'signal_level': '-18.5 dBm',
                'port_status': 'up',
                'last_down': '2 часа назад',
                'recommendation': 'Проблема на стороне клиента'
            },
            'timestamp': timezone.now().isoformat()
        }
        
        return Response(olt_response)
    
    @action(detail=True, methods=['post'])
    def change_status(self, request, pk=None):
        """Изменить статус тикета"""
        ticket = self.get_object()
        new_status = request.data.get('status')
        
        if new_status not in dict(Ticket.STATUS_CHOICES):
            return Response(
                {'error': 'Неверный статус'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        ticket.status = new_status
        ticket.save()
        
        return Response(TicketSerializer(ticket).data)

class CommentViewSet(viewsets.ModelViewSet):
    """ViewSet для комментариев"""
    queryset = Comment.objects.all().select_related('ticket', 'author')
    serializer_class = CommentSerializer
    permission_classes = [permissions.AllowAny]  
    
    def get_queryset(self):
        """Фильтрация комментариев"""
        queryset = super().get_queryset()
        
        # Фильтр по тикету
        ticket_id = self.request.query_params.get('ticket', None)
        if ticket_id:
            queryset = queryset.filter(ticket_id=ticket_id)
        
        return queryset

class KnowledgeArticleViewSet(viewsets.ModelViewSet):
    """ViewSet для базы знаний"""
    queryset = KnowledgeArticle.objects.filter(is_published=True).order_by('-updated_at')
    serializer_class = KnowledgeArticleSerializer
    permission_classes = [permissions.AllowAny]  
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    search_fields = ['title', 'content', 'tags']
    filterset_fields = ['category', 'is_published']
    
    @action(detail=True, methods=['post'])
    def increment_views(self, request, pk=None):
        """Увеличить счетчик просмотров"""
        article = self.get_object()
        article.views_count += 1
        article.save()
        return Response({'views_count': article.views_count})

class DashboardViewSet(viewsets.ViewSet):
    """ViewSet для дашборда"""
    permission_classes = [permissions.AllowAny] 
    
    def list(self, request):
        """Получить статистику для дашборда"""
        # Базовая статистика
        total_tickets = Ticket.objects.count()
        open_tickets = Ticket.objects.filter(status__in=['new', 'in_progress', 'pending']).count()
        overdue_tickets = Ticket.objects.filter(
            deadline__lt=timezone.now(),
            status__in=['new', 'in_progress', 'pending']
        ).count()
        
        # Среднее время решения (в часах)
        resolved_tickets = Ticket.objects.filter(status='resolved', resolved_at__isnull=False)
        avg_time = resolved_tickets.aggregate(
            avg_time=Avg(F('resolved_at') - F('created_at'))
        )['avg_time']
        
        avg_resolution_time = 0
        if avg_time:
            avg_resolution_time = avg_time.total_seconds() / 3600
        
        # Распределение по статусам
        tickets_by_status = {}
        for status_code, status_name in Ticket.STATUS_CHOICES:
            count = Ticket.objects.filter(status=status_code).count()
            if count > 0:
                tickets_by_status[status_name] = count
        
        # Распределение по категориям
        tickets_by_category = {}
        for category_code, category_name in Ticket.CATEGORY_CHOICES:
            count = Ticket.objects.filter(category=category_code).count()
            if count > 0:
                tickets_by_category[category_name] = count
        
        # Последние тикеты
        recent_tickets = Ticket.objects.all().order_by('-created_at')[:5]
        
        data = {
            'total_tickets': total_tickets,
            'open_tickets': open_tickets,
            'overdue_tickets': overdue_tickets,
            'avg_resolution_time': round(avg_resolution_time, 1),
            'tickets_by_status': tickets_by_status,
            'tickets_by_category': tickets_by_category,
            'recent_tickets': TicketListSerializer(recent_tickets, many=True).data
        }
        
        return Response(data)