from django.contrib import admin
from .models import Block, Room, RoomAllocation

@admin.register(Block)
class BlockAdmin(admin.ModelAdmin):
    list_display = ['name', 'total_floors']

@admin.register(Room)
class RoomAdmin(admin.ModelAdmin):
    list_display = ['block', 'room_number', 'floor', 'room_type', 'capacity', 'status']
    list_filter = ['block', 'floor', 'status', 'room_type']

@admin.register(RoomAllocation)
class RoomAllocationAdmin(admin.ModelAdmin):
    list_display = ['student', 'room', 'bed_number', 'allocated_date', 'is_active']
    list_filter = ['is_active', 'room__block']
    search_fields = ['student__name', 'student__hostel_id']
