from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    ClientViewSet, EquipmentViewSet, TicketViewSet,
    CommentViewSet, KnowledgeArticleViewSet, DashboardViewSet
)

router = DefaultRouter()
router.register(r'clients', ClientViewSet)
router.register(r'equipment', EquipmentViewSet)
router.register(r'tickets', TicketViewSet)
router.register(r'comments', CommentViewSet)
router.register(r'knowledge', KnowledgeArticleViewSet)
router.register(r'dashboard', DashboardViewSet, basename='dashboard')

urlpatterns = [
    path('', include(router.urls)),
]