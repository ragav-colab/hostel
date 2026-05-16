from rest_framework import serializers
from .models import Complaint

class ComplaintSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.name', read_only=True)
    student_hostel_id = serializers.CharField(source='student.hostel_id', read_only=True)
    class Meta:
        model = Complaint
        fields = '__all__'
        read_only_fields = ['status', 'assigned_to', 'resolution_notes', 'resolved_at']
