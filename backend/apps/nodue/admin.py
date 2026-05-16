from django.contrib import admin
from .models import NoDueCertificate

@admin.register(NoDueCertificate)
class NoDueAdmin(admin.ModelAdmin):
    list_display = ['student', 'certificate_number', 'overall_status', 'verified_by', 'created_at']
    list_filter = ['overall_status']
    search_fields = ['student__name', 'certificate_number']
    readonly_fields = ['certificate_number', 'overall_status']
