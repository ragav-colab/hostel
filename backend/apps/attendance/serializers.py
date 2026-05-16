from rest_framework import serializers
from .models import StudentAttendance, SupervisorAttendance, WardenStatus, QRAttendanceLog


class StudentAttendanceSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.name', read_only=True)
    student_hostel_id = serializers.CharField(source='student.hostel_id', read_only=True)

    class Meta:
        model = StudentAttendance
        fields = '__all__'


class SupervisorAttendanceSerializer(serializers.ModelSerializer):
    supervisor_name = serializers.CharField(source='supervisor.get_full_name', read_only=True)
    supervisor_username = serializers.CharField(source='supervisor.username', read_only=True)

    class Meta:
        model = SupervisorAttendance
        fields = '__all__'


class WardenStatusSerializer(serializers.ModelSerializer):
    warden_name = serializers.CharField(source='warden.get_full_name', read_only=True)
    warden_username = serializers.CharField(source='warden.username', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = WardenStatus
        fields = '__all__'


class QRAttendanceLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = QRAttendanceLog
        fields = '__all__'
