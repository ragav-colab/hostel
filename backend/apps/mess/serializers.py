from rest_framework import serializers
from .models import MessMenu, MessAttendance, MessBill, FoodFeedback

class MessMenuSerializer(serializers.ModelSerializer):
    class Meta:
        model = MessMenu
        fields = '__all__'

class MessAttendanceSerializer(serializers.ModelSerializer):
    class Meta:
        model = MessAttendance
        fields = '__all__'

class MessBillSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.name', read_only=True)
    balance = serializers.SerializerMethodField()
    class Meta:
        model = MessBill
        fields = '__all__'
    def get_balance(self, obj):
        return float(obj.total_amount - obj.amount_paid)

class FoodFeedbackSerializer(serializers.ModelSerializer):
    class Meta:
        model = FoodFeedback
        fields = '__all__'
