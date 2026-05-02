from django.db import models
from django.contrib.auth.models import User
from django.utils import timezone
from django.core.exceptions import ValidationError
import uuid

class Client(models.Model):
    CONTRACT_TYPES = [
        ('physical', 'Физическое лицо'),
        ('legal', 'Юридическое лицо'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    contract_number = models.CharField(
        max_length=50, 
        unique=True, 
        verbose_name="Номер договора"
    )
    full_name = models.CharField(max_length=200, verbose_name="ФИО")
    address = models.TextField(verbose_name="Адрес установки")
    phone = models.CharField(max_length=20, verbose_name="Телефон")
    email = models.EmailField(blank=True, verbose_name="Email")
    contract_type = models.CharField(
        max_length=10, 
        choices=CONTRACT_TYPES, 
        default='physical',
        verbose_name="Тип договора"
    )
    tariff = models.CharField(max_length=100, verbose_name="Тарифный план")
    balance = models.DecimalField(
        max_digits=10, 
        decimal_places=2, 
        default=0.00,
        verbose_name="Баланс"
    )
    is_active = models.BooleanField(default=True, verbose_name="Активен")
    registration_date = models.DateField(auto_now_add=True, verbose_name="Дата регистрации")
    
    class Meta:
        verbose_name = "Клиент"
        verbose_name_plural = "Клиенты"
        ordering = ['-registration_date']
    
    def __str__(self):
        return f"{self.contract_number} - {self.full_name}"
    
    def save(self, *args, **kwargs):
        if not self.contract_number:
            last_client = Client.objects.order_by('-id').first()
            if last_client and last_client.contract_number.startswith('ДГ-'):
                try:
                    last_num = int(last_client.contract_number.split('-')[-1])
                    self.contract_number = f"ДГ-{last_num + 1:04d}"
                except:
                    self.contract_number = f"ДГ-0001"
            else:
                self.contract_number = f"ДГ-0001"
        super().save(*args, **kwargs)


class Equipment(models.Model):
    EQUIPMENT_TYPES = [
        ('router', 'Роутер'),
        ('ont', 'ONT-терминал (GPON)'),
        ('stb', 'ТВ-приставка'),
        ('modem', 'Модем'),
        ('other', 'Другое'),
    ]
    
    STATUS_CHOICES = [
        ('active', 'Активно'),
        ('reserve', 'Резерв'),
        ('broken', 'Неисправно'),
        ('returned', 'Возвращено'),
    ]
    
    client = models.ForeignKey(
        Client, 
        on_delete=models.CASCADE, 
        related_name='equipment',
        verbose_name="Клиент"
    )
    serial_number = models.CharField(max_length=100, unique=True, verbose_name="Серийный номер")
    mac_address = models.CharField(max_length=17, unique=True, verbose_name="MAC-адрес")
    equipment_type = models.CharField(
        max_length=20, 
        choices=EQUIPMENT_TYPES, 
        default='router',
        verbose_name="Тип оборудования"
    )
    model = models.CharField(max_length=100, verbose_name="Модель")
    ip_address = models.GenericIPAddressField(blank=True, null=True, verbose_name="IP-адрес")
    installation_date = models.DateField(auto_now_add=True, verbose_name="Дата установки")
    status = models.CharField(
        max_length=20, 
        choices=STATUS_CHOICES, 
        default='active',
        verbose_name="Статус"
    )
    
    class Meta:
        verbose_name = "Оборудование"
        verbose_name_plural = "Оборудование"
    
    def __str__(self):
        return f"{self.model} ({self.serial_number})"
    
    def clean(self):
        if self.mac_address:
            import re
            mac_pattern = re.compile(r'^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$')
            if not mac_pattern.match(self.mac_address):
                raise ValidationError({'mac_address': 'Неверный формат MAC-адреса'})
    
    def save(self, *args, **kwargs):
        self.clean()
        super().save(*args, **kwargs)


class Ticket(models.Model):
    STATUS_CHOICES = [
        ('new', 'Новый'),
        ('in_progress', 'В работе'),
        ('pending', 'На паузе'),
        ('resolved', 'Решен'),
        ('closed', 'Закрыт'),
    ]
    
    PRIORITY_CHOICES = [
        (1, 'Высокий'),
        (2, 'Средний'),
        (3, 'Низкий'),
    ]
    
    CATEGORY_CHOICES = [
        ('no_internet', 'Нет интернета'),
        ('slow_speed', 'Низкая скорость'),
        ('no_tv', 'Нет ТВ'),
        ('equipment', 'Оборудование'),
        ('billing', 'Биллинг'),
        ('other', 'Другое'),
    ]

    title = models.CharField(max_length=200, verbose_name="Заголовок")
    description = models.TextField(verbose_name="Описание проблемы")
    client = models.ForeignKey(
        Client, 
        on_delete=models.CASCADE, 
        related_name='tickets',
        verbose_name="Клиент"
    )
    equipment = models.ForeignKey(
        Equipment, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True,
        related_name='tickets',
        verbose_name="Оборудование"
    )
    status = models.CharField(
        max_length=20, 
        choices=STATUS_CHOICES, 
        default='new',
        verbose_name="Статус"
    )
    priority = models.IntegerField(
        choices=PRIORITY_CHOICES, 
        default=3,
        verbose_name="Приоритет"
    )
    category = models.CharField(
        max_length=20, 
        choices=CATEGORY_CHOICES, 
        default='other',
        verbose_name="Категория"
    )
    
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Создан")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Обновлен")
    deadline = models.DateTimeField(blank=True, null=True, verbose_name="Дедлайн по SLA")
    resolved_at = models.DateTimeField(blank=True, null=True, verbose_name="Решен")
    
    created_by = models.ForeignKey(
        User, 
        on_delete=models.SET_NULL, 
        null=True,
        related_name='created_tickets',
        verbose_name="Кто создал"
    )
    assignee = models.ForeignKey(
        User, 
        on_delete=models.SET_NULL, 
        null=True, 
        blank=True,
        related_name='assigned_tickets',
        verbose_name="Исполнитель"
    )

    sla_status = models.CharField(
        max_length=20,
        choices=[
            ('ok', 'В норме'),
            ('warning', 'Предупреждение'),
            ('violated', 'Нарушен'),
        ],
        default='ok',
        verbose_name="Статус SLA"
    )
    first_response_at = models.DateTimeField(blank=True, null=True, verbose_name="Первый ответ")
    
    class Meta:
        verbose_name = "Тикет"
        verbose_name_plural = "Тикеты"
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['status', 'priority']),
            models.Index(fields=['client', 'created_at']),
        ]
    
    def __str__(self):
        return f"Тикет #{self.id}: {self.title}"
    
    def calculate_deadline(self):
        from django.utils.timezone import now
        
        if self.priority == 1:  #высокий
            return now() + timezone.timedelta(hours=2)
        elif self.priority == 2:  #средний
            return now() + timezone.timedelta(hours=8)
        else:  # Низкий
            return now() + timezone.timedelta(days=3)
    
    def check_sla_status(self):
        from django.utils.timezone import now
        
        if not self.deadline:
            return
        
        time_remaining = self.deadline - now()
        hours_remaining = time_remaining.total_seconds() / 3600
        
        if hours_remaining < 0:
            self.sla_status = 'violated'
        elif hours_remaining < 1:
            self.sla_status = 'warning'
        else:
            self.sla_status = 'ok'
    
    def save(self, *args, **kwargs):
        if not self.pk:
            self.deadline = self.calculate_deadline()
            
            if not self.assignee:
                from django.contrib.auth.models import User
                tech_user = User.objects.filter(
                    groups__name='Техподдержка',
                    is_active=True
                ).first()
                if tech_user:
                    self.assignee = tech_user

        self.check_sla_status()
        
        if self.status == 'resolved' and not self.resolved_at:
            self.resolved_at = timezone.now()
        
        super().save(*args, **kwargs)
    
    @property
    def is_overdue(self):
        if not self.deadline:
            return False
        return timezone.now() > self.deadline
    
    @property
    def time_until_deadline(self):
        if not self.deadline:
            return None
        return self.deadline - timezone.now()


class Comment(models.Model):
    ticket = models.ForeignKey(
        Ticket, 
        on_delete=models.CASCADE, 
        related_name='comments',
        verbose_name="Тикет"
    )
    author = models.ForeignKey(
        User, 
        on_delete=models.CASCADE,
        verbose_name="Автор"
    )
    text = models.TextField(verbose_name="Текст")
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Создан")
    is_internal = models.BooleanField(
        default=False, 
        verbose_name="Внутренний комментарий",
        help_text="Виден только сотрудникам"
    )
    
    class Meta:
        verbose_name = "Комментарий"
        verbose_name_plural = "Комментарии"
        ordering = ['created_at']
    
    def __str__(self):
        return f"Комментарий #{self.id} к тикету {self.ticket.id}"



#база знани
class KnowledgeArticle(models.Model):
    CATEGORY_CHOICES = [
        ('troubleshooting', 'Решение проблем'),
        ('setup', 'Настройка оборудования'),
        ('billing', 'Оплата и биллинг'),
        ('policy', 'Политика компании'),
        ('other', 'Другое'),
    ]
    
    title = models.CharField(max_length=200, verbose_name="Заголовок")
    content = models.TextField(verbose_name="Содержание")
    category = models.CharField(
        max_length=20, 
        choices=CATEGORY_CHOICES, 
        default='troubleshooting',
        verbose_name="Категория"
    )
    created_at = models.DateTimeField(auto_now_add=True, verbose_name="Создана")
    updated_at = models.DateTimeField(auto_now=True, verbose_name="Обновлена")
    is_published = models.BooleanField(default=True, verbose_name="Опубликована")
    
    class Meta:
        verbose_name = "Статья базы знаний"
        verbose_name_plural = "База знаний"
        ordering = ['-updated_at']
    
    def __str__(self):
        return self.title
