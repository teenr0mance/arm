from django.contrib import admin
from .models import Client, Equipment, Ticket, Comment, KnowledgeArticle

@admin.register(Client)
class ClientAdmin(admin.ModelAdmin):
    list_display = ('contract_number', 'full_name', 'phone', 'tariff', 'balance', 'is_active')
    list_filter = ('contract_type', 'is_active')
    search_fields = ('contract_number', 'full_name', 'phone')
    list_editable = ('balance', 'is_active')

@admin.register(Equipment)
class EquipmentAdmin(admin.ModelAdmin):
    list_display = ('serial_number', 'model', 'client', 'equipment_type', 'status')
    list_filter = ('equipment_type', 'status')
    search_fields = ('serial_number', 'mac_address', 'client__full_name')

@admin.register(Ticket)
class TicketAdmin(admin.ModelAdmin):
    list_display = ('id', 'title', 'client', 'status', 'priority', 'category', 'assignee', 'created_at', 'sla_status')
    list_filter = ('status', 'priority', 'category', 'sla_status')
    search_fields = ('title', 'description', 'client__full_name')
    list_editable = ('status', 'priority', 'assignee')
    readonly_fields = ('created_at', 'updated_at', 'deadline')

@admin.register(KnowledgeArticle)
class KnowledgeArticleAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'is_published', 'updated_at')
    list_filter = ('category', 'is_published')
    search_fields = ('title', 'content')

admin.site.register(Comment)