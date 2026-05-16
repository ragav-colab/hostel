from django.contrib import admin
from .models import Student

@admin.register(Student)
class StudentAdmin(admin.ModelAdmin):
    list_display = ['hostel_id', 'name', 'department', 'year', 'phone', 'status']
    list_filter = ['department', 'year', 'status', 'gender']
    search_fields = ['name', 'hostel_id', 'roll_number', 'email']
    readonly_fields = ['hostel_id', 'joining_date']
