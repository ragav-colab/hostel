from rest_framework import serializers
from .models import LeaveApplication

class LeaveSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.name', read_only=True)
    student_hostel_id = serializers.CharField(source='student.hostel_id', read_only=True)
    days = serializers.ReadOnlyField()

    class Meta:
        model = LeaveApplication
        fields = '__all__'
        read_only_fields = ['status', 'reviewed_by', 'review_notes', 'reviewed_at']
