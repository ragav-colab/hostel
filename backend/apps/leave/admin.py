from django.contrib import admin
from .models import LeaveApplication

@admin.register(LeaveApplication)
class LeaveAdmin(admin.ModelAdmin):
    list_display = ['student', 'leave_type', 'from_date', 'to_date', 'status', 'created_at']
    list_filter = ['status', 'leave_type']
    search_fields = ['student__name', 'student__hostel_id']
