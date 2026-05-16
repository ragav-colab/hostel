from django.contrib import admin
from .models import StudentAttendance, SupervisorAttendance, WardenStatus, QRAttendanceLog

@admin.register(StudentAttendance)
class StudentAttendanceAdmin(admin.ModelAdmin):
    list_display = ['student', 'date', 'status', 'check_in', 'check_out', 'is_late', 'qr_marked']
    list_filter = ['status', 'is_late', 'qr_marked']
    search_fields = ['student__name', 'student__hostel_id']

@admin.register(SupervisorAttendance)
class SupervisorAttendanceAdmin(admin.ModelAdmin):
    list_display = ['supervisor', 'date', 'status', 'login_time', 'logout_time']
    list_filter = ['status']

@admin.register(WardenStatus)
class WardenStatusAdmin(admin.ModelAdmin):
    list_display = ['warden', 'status', 'message', 'updated_at']

admin.site.register(QRAttendanceLog)
