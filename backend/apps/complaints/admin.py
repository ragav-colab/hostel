from django.contrib import admin
from .models import Complaint

@admin.register(Complaint)
class ComplaintAdmin(admin.ModelAdmin):
    list_display = ['student', 'category', 'subject', 'status', 'created_at']
    list_filter = ['status', 'category']
    search_fields = ['student__name', 'subject']
