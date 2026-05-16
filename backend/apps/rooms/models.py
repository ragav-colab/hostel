from django.db import models
from apps.students.models import Student

class Block(models.Model):
    name = models.CharField(max_length=50)
    total_floors = models.IntegerField(default=1)
    description = models.TextField(blank=True)

    def __str__(self):
        return self.name

class Room(models.Model):
    TYPE_CHOICES = [
        ('single', 'Single'),
        ('double', 'Double'),
        ('triple', 'Triple'),
        ('dormitory', 'Dormitory'),
    ]
    STATUS_CHOICES = [
        ('available', 'Available'),
        ('full', 'Full'),
        ('maintenance', 'Under Maintenance'),
    ]

    block = models.ForeignKey(Block, on_delete=models.CASCADE, related_name='rooms')
    room_number = models.CharField(max_length=10)
    floor = models.IntegerField(default=1)
    room_type = models.CharField(max_length=15, choices=TYPE_CHOICES, default='double')
    capacity = models.IntegerField(default=2)
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='available')
    amenities = models.JSONField(default=list, blank=True)

    class Meta:
        unique_together = ['block', 'room_number']
        ordering = ['block', 'floor', 'room_number']

    def __str__(self):
        return f"{self.block.name} - {self.room_number}"

    @property
    def occupied_beds(self):
        return self.allocations.filter(is_active=True).count()

    @property
    def vacant_beds(self):
        return self.capacity - self.occupied_beds

class RoomAllocation(models.Model):
    student = models.OneToOneField(Student, on_delete=models.CASCADE, related_name='room_allocation')
    room = models.ForeignKey(Room, on_delete=models.CASCADE, related_name='allocations')
    bed_number = models.CharField(max_length=5)
    allocated_date = models.DateField(auto_now_add=True)
    is_active = models.BooleanField(default=True)
    notes = models.TextField(blank=True)

    def __str__(self):
        return f"{self.student.name} → {self.room}"

    class Meta:
        unique_together = ['room', 'bed_number', 'is_active']
