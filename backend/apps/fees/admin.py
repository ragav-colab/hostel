from django.contrib import admin
from .models import HostelFee, FeeReductionRequest

@admin.register(HostelFee)
class HostelFeeAdmin(admin.ModelAdmin):
    list_display = ['student', 'academic_year', 'semester', 'amount', 'amount_paid', 'status', 'due_date']
    list_filter = ['status', 'academic_year', 'semester']
    search_fields = ['student__name', 'student__hostel_id']

@admin.register(FeeReductionRequest)
class FeeReductionAdmin(admin.ModelAdmin):
    list_display = ['student', 'requested_reduction', 'status', 'created_at']
    list_filter = ['status']
