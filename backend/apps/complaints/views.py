from rest_framework import generics, filters
from django_filters.rest_framework import DjangoFilterBackend
from .models import Complaint
from .serializers import ComplaintSerializer

class ComplaintListCreateView(generics.ListCreateAPIView):
    queryset = Complaint.objects.select_related('student').all()
    serializer_class = ComplaintSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['status', 'category', 'student']
    search_fields = ['subject', 'student__name', 'student__hostel_id']

class ComplaintDetailView(generics.RetrieveUpdateAPIView):
    queryset = Complaint.objects.all()
    serializer_class = ComplaintSerializer

class MyComplaintsView(generics.ListCreateAPIView):
    serializer_class = ComplaintSerializer
    def get_queryset(self):
        try:
            student = self.request.user.student_profile
            return Complaint.objects.filter(student=student)
        except Exception:
            return Complaint.objects.none()
