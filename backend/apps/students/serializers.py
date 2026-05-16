from rest_framework import serializers
from .models import Student

class StudentSerializer(serializers.ModelSerializer):
    room_info = serializers.SerializerMethodField()

    class Meta:
        model = Student
        fields = '__all__'
        read_only_fields = ['hostel_id', 'created_at', 'updated_at']

    def get_room_info(self, obj):
        try:
            alloc = obj.room_allocation
            return {
                'block': alloc.room.block.name,
                'room': alloc.room.room_number,
                'bed': alloc.bed_number,
            }
        except Exception:
            return None

class StudentListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Student
        fields = ['id', 'hostel_id', 'name', 'email', 'phone', 'department', 'year', 'status', 'photo']
