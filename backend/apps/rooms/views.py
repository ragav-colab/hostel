from rest_framework import generics, filters
from rest_framework.views import APIView
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from .models import Block, Room, RoomAllocation
from .serializers import BlockSerializer, RoomSerializer, RoomAllocationSerializer

class BlockListCreateView(generics.ListCreateAPIView):
    queryset = Block.objects.all()
    serializer_class = BlockSerializer

class BlockDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Block.objects.all()
    serializer_class = BlockSerializer

class RoomListCreateView(generics.ListCreateAPIView):
    queryset = Room.objects.select_related('block').all()
    serializer_class = RoomSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['block', 'floor', 'status', 'room_type']
    search_fields = ['room_number']

class RoomDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Room.objects.all()
    serializer_class = RoomSerializer

class AllocationListCreateView(generics.ListCreateAPIView):
    queryset = RoomAllocation.objects.select_related('student', 'room__block').filter(is_active=True)
    serializer_class = RoomAllocationSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['room__block', 'room', 'is_active']
    search_fields = ['student__name', 'student__hostel_id']

class AllocationDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = RoomAllocation.objects.all()
    serializer_class = RoomAllocationSerializer

class OccupancyStatsView(APIView):
    def get(self, request):
        total_rooms = Room.objects.count()
        available = Room.objects.filter(status='available').count()
        full = Room.objects.filter(status='full').count()
        maintenance = Room.objects.filter(status='maintenance').count()
        blocks = []
        for block in Block.objects.all():
            rooms = block.rooms.all()
            blocks.append({
                'block': block.name,
                'total': rooms.count(),
                'occupied': rooms.filter(status='full').count(),
                'available': rooms.filter(status='available').count(),
            })
        return Response({
            'total_rooms': total_rooms,
            'available': available,
            'full': full,
            'maintenance': maintenance,
            'blocks': blocks,
        })
