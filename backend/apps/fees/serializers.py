from rest_framework import serializers
from .models import HostelFee, FeeReductionRequest

class HostelFeeSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.name', read_only=True)
    student_hostel_id = serializers.CharField(source='student.hostel_id', read_only=True)
    net_amount = serializers.ReadOnlyField()
    balance = serializers.ReadOnlyField()

    class Meta:
        model = HostelFee
        fields = '__all__'

class FeeReductionSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.name', read_only=True)

    class Meta:
        model = FeeReductionRequest
        fields = '__all__'
        read_only_fields = ['status', 'reviewed_by', 'reviewed_at']
