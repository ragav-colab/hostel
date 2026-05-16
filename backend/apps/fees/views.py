from rest_framework import generics, filters, status
from rest_framework.views import APIView
from rest_framework.response import Response
from django.utils import timezone
from django_filters.rest_framework import DjangoFilterBackend
from .models import HostelFee, FeeReductionRequest
from .serializers import HostelFeeSerializer, FeeReductionSerializer

class HostelFeeListCreateView(generics.ListCreateAPIView):
    queryset = HostelFee.objects.select_related('student').all()
    serializer_class = HostelFeeSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['status', 'academic_year', 'semester', 'student']
    search_fields = ['student__name', 'student__hostel_id']

class HostelFeeDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = HostelFee.objects.all()
    serializer_class = HostelFeeSerializer

class MyFeesView(generics.ListAPIView):
    serializer_class = HostelFeeSerializer
    def get_queryset(self):
        try:
            student = self.request.user.student_profile
            return HostelFee.objects.filter(student=student)
        except Exception:
            return HostelFee.objects.none()

class FeeReductionListCreateView(generics.ListCreateAPIView):
    queryset = FeeReductionRequest.objects.select_related('student').all()
    serializer_class = FeeReductionSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['status', 'student']

class FeeReductionDetailView(generics.RetrieveUpdateAPIView):
    queryset = FeeReductionRequest.objects.all()
    serializer_class = FeeReductionSerializer

class ApproveFeeReductionView(APIView):
    def post(self, request, pk):
        try:
            req = FeeReductionRequest.objects.get(pk=pk)
            action = request.data.get('action')  # 'approve' or 'reject'
            if action == 'approve':
                req.status = 'approved'
                req.hostel_fee.discount = req.requested_reduction
                req.hostel_fee.save()
            else:
                req.status = 'rejected'
            req.reviewed_by = request.user.get_full_name() or request.user.username
            req.review_notes = request.data.get('notes', '')
            req.reviewed_at = timezone.now()
            req.save()
            return Response({'status': req.status})
        except FeeReductionRequest.DoesNotExist:
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)

class FeeSummaryView(APIView):
    def get(self, request):
        fees = HostelFee.objects.all()
        total = sum(f.net_amount for f in fees)
        collected = sum(f.amount_paid for f in fees)
        pending_count = fees.filter(status='pending').count()
        return Response({
            'total_billed': float(total),
            'total_collected': float(collected),
            'pending_count': pending_count,
            'collection_percent': round((float(collected) / float(total) * 100), 1) if total else 0,
        })
