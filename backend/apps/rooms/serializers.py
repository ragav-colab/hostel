# serializers.py
from rest_framework import serializers
from .models import Block, Room, RoomAllocation

class BlockSerializer(serializers.ModelSerializer):
    total_rooms = serializers.SerializerMethodField()
    occupied_rooms = serializers.SerializerMethodField()
    class Meta:
        model = Block
        fields = '__all__'
    def get_total_rooms(self, obj):
        return obj.rooms.count()
    def get_occupied_rooms(self, obj):
        return obj.rooms.filter(status='full').count()

class RoomSerializer(serializers.ModelSerializer):
    block_name = serializers.CharField(source='block.name', read_only=True)
    occupied_beds = serializers.ReadOnlyField()
    vacant_beds = serializers.ReadOnlyField()
    class Meta:
        model = Room
        fields = '__all__'

class RoomAllocationSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.name', read_only=True)
    student_hostel_id = serializers.CharField(source='student.hostel_id', read_only=True)
    room_number = serializers.CharField(source='room.room_number', read_only=True)
    block_name = serializers.CharField(source='room.block.name', read_only=True)
    class Meta:
        model = RoomAllocation
        fields = '__all__'
