from rest_framework import generics, filters
from django_filters.rest_framework import DjangoFilterBackend
from .models import Student
from .serializers import StudentSerializer, StudentListSerializer

class StudentListCreateView(generics.ListCreateAPIView):
    queryset = Student.objects.all()
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['department', 'year', 'status', 'gender']
    search_fields = ['name', 'hostel_id', 'roll_number', 'email', 'phone']
    ordering_fields = ['name', 'created_at', 'year']

    def get_serializer_class(self):
        if self.request.method == 'GET':
            return StudentListSerializer
        return StudentSerializer

class StudentDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Student.objects.all()
    serializer_class = StudentSerializer

class MyProfileView(generics.RetrieveAPIView):
    serializer_class = StudentSerializer
    def get_object(self):
        return Student.objects.get(user=self.request.user)
