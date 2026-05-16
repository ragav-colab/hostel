from rest_framework import generics, filters
from django_filters.rest_framework import DjangoFilterBackend
from .models import MessMenu, MessAttendance, MessBill, FoodFeedback
from .serializers import MessMenuSerializer, MessAttendanceSerializer, MessBillSerializer, FoodFeedbackSerializer

class MessMenuListView(generics.ListCreateAPIView):
    queryset = MessMenu.objects.all()
    serializer_class = MessMenuSerializer

class MessMenuDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = MessMenu.objects.all()
    serializer_class = MessMenuSerializer

class MessAttendanceListView(generics.ListCreateAPIView):
    queryset = MessAttendance.objects.select_related('student').all()
    serializer_class = MessAttendanceSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['student', 'date', 'meal']

class MessBillListView(generics.ListCreateAPIView):
    queryset = MessBill.objects.select_related('student').all()
    serializer_class = MessBillSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['status', 'month', 'year', 'student']
    search_fields = ['student__name', 'student__hostel_id']

class MessBillDetailView(generics.RetrieveUpdateAPIView):
    queryset = MessBill.objects.all()
    serializer_class = MessBillSerializer

class FoodFeedbackListView(generics.ListCreateAPIView):
    queryset = FoodFeedback.objects.all()
    serializer_class = FoodFeedbackSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['date', 'meal']
