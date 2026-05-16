from rest_framework import serializers
from .models import Employee, EmployeeAttendance, EmployeeSalary


class EmployeeSerializer(serializers.ModelSerializer):
    role_display = serializers.CharField(source='get_role_display', read_only=True)
    shift_display = serializers.CharField(source='get_shift_display', read_only=True)

    class Meta:
        model = Employee
        fields = '__all__'
        read_only_fields = ['emp_id', 'created_at', 'updated_at', 'is_deleted', 'deleted_at']


class EmployeeListSerializer(serializers.ModelSerializer):
    role_display = serializers.CharField(source='get_role_display', read_only=True)
    shift_display = serializers.CharField(source='get_shift_display', read_only=True)

    class Meta:
        model = Employee
        fields = ['id', 'emp_id', 'name', 'phone', 'role', 'role_display',
                  'shift', 'shift_display', 'salary', 'status', 'joining_date', 'photo']


class EmployeeAttendanceSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source='employee.name', read_only=True)
    employee_emp_id = serializers.CharField(source='employee.emp_id', read_only=True)
    employee_role = serializers.CharField(source='employee.get_role_display', read_only=True)

    class Meta:
        model = EmployeeAttendance
        fields = '__all__'


class EmployeeSalarySerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source='employee.name', read_only=True)
    employee_emp_id = serializers.CharField(source='employee.emp_id', read_only=True)

    class Meta:
        model = EmployeeSalary
        fields = '__all__'
