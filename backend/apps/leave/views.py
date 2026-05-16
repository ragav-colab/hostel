from rest_framework import generics, filters, status
from rest_framework.views import APIView
from rest_framework.response import Response
from django.utils import timezone
from django_filters.rest_framework import DjangoFilterBackend
from .models import LeaveApplication
from .serializers import LeaveSerializer

class LeaveListCreateView(generics.ListCreateAPIView):
    queryset = LeaveApplication.objects.select_related('student').all()
    serializer_class = LeaveSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['status', 'leave_type', 'student']
    search_fields = ['student__name', 'student__hostel_id']

class LeaveDetailView(generics.RetrieveUpdateAPIView):
    queryset = LeaveApplication.objects.all()
    serializer_class = LeaveSerializer

class MyLeaveView(generics.ListCreateAPIView):
    serializer_class = LeaveSerializer
    def get_queryset(self):
        try:
            student = self.request.user.student_profile
            return LeaveApplication.objects.filter(student=student)
        except Exception:
            return LeaveApplication.objects.none()

class ReviewLeaveView(APIView):
    def post(self, request, pk):
        try:
            leave = LeaveApplication.objects.get(pk=pk)
            action = request.data.get('action')
            if action == 'approve':
                leave.status = 'approved'
            elif action == 'reject':
                leave.status = 'rejected'
            else:
                return Response({'error': 'Invalid action'}, status=status.HTTP_400_BAD_REQUEST)
            leave.reviewed_by = request.user.get_full_name() or request.user.username
            leave.review_notes = request.data.get('notes', '')
            leave.reviewed_at = timezone.now()
            leave.save()
            return Response({'status': leave.status})
        except LeaveApplication.DoesNotExist:
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
