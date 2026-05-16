from rest_framework import serializers
from .models import NoDueCertificate

class NoDueSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.name', read_only=True)
    student_hostel_id = serializers.CharField(source='student.hostel_id', read_only=True)

    class Meta:
        model = NoDueCertificate
        fields = '__all__'
        read_only_fields = ['overall_status', 'certificate_number', 'issued_at']
