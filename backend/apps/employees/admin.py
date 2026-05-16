from django.contrib import admin
from .models import Employee, EmployeeAttendance, EmployeeSalary


@admin.register(Employee)
class EmployeeAdmin(admin.ModelAdmin):
    list_display = ['emp_id', 'name', 'role', 'shift', 'salary', 'status', 'is_deleted', 'joining_date']
    list_filter = ['role', 'shift', 'status', 'is_deleted']
    search_fields = ['name', 'emp_id', 'phone']
    readonly_fields = ['emp_id', 'joining_date', 'created_at', 'updated_at']
    actions = ['soft_delete_selected', 'revive_selected']

    def soft_delete_selected(self, request, queryset):
        for emp in queryset:
            emp.soft_delete()
    soft_delete_selected.short_description = 'Soft delete selected employees'

    def revive_selected(self, request, queryset):
        for emp in queryset:
            emp.revive()
    revive_selected.short_description = 'Revive selected employees'


@admin.register(EmployeeAttendance)
class EmployeeAttendanceAdmin(admin.ModelAdmin):
    list_display = ['employee', 'date', 'status', 'check_in', 'check_out', 'qr_marked']
    list_filter = ['status', 'date', 'qr_marked']
    search_fields = ['employee__name', 'employee__emp_id']


@admin.register(EmployeeSalary)
class EmployeeSalaryAdmin(admin.ModelAdmin):
    list_display = ['employee', 'month', 'year', 'base_salary', 'net_salary', 'status']
    list_filter = ['status', 'month', 'year']
