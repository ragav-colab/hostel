from rest_framework import generics, filters
from django_filters.rest_framework import DjangoFilterBackend
from .models import NoDueCertificate
from .serializers import NoDueSerializer

class NoDueListCreateView(generics.ListCreateAPIView):
    queryset = NoDueCertificate.objects.select_related('student').all()
    serializer_class = NoDueSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['overall_status', 'student']
    search_fields = ['student__name', 'student__hostel_id', 'certificate_number']

class NoDueDetailView(generics.RetrieveUpdateAPIView):
    queryset = NoDueCertificate.objects.all()
    serializer_class = NoDueSerializer

class MyNoDueView(generics.ListAPIView):
    serializer_class = NoDueSerializer
    def get_queryset(self):
        try:
            student = self.request.user.student_profile
            return NoDueCertificate.objects.filter(student=student)
        except Exception:
            return NoDueCertificate.objects.none()
