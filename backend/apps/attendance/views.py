from rest_framework import generics, filters, status
from rest_framework.views import APIView
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from django.utils import timezone
from .models import StudentAttendance, SupervisorAttendance, WardenStatus, QRAttendanceLog
from .serializers import (StudentAttendanceSerializer, SupervisorAttendanceSerializer,
                           WardenStatusSerializer, QRAttendanceLogSerializer)


class StudentAttendanceListCreateView(generics.ListCreateAPIView):
    queryset = StudentAttendance.objects.select_related('student').all()
    serializer_class = StudentAttendanceSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['student', 'date', 'status', 'is_late']
    search_fields = ['student__name', 'student__hostel_id']


class StudentAttendanceDetailView(generics.RetrieveUpdateAPIView):
    queryset = StudentAttendance.objects.all()
    serializer_class = StudentAttendanceSerializer


class StudentAttendanceSummaryView(APIView):
    def get(self, request):
        month = int(request.query_params.get('month', timezone.now().month))
        year = int(request.query_params.get('year', timezone.now().year))
        records = StudentAttendance.objects.filter(date__month=month, date__year=year)
        summary = {}
        for r in records:
            sid = r.student_id
            if sid not in summary:
                summary[sid] = {
                    'student_id': sid, 'name': r.student.name,
                    'hostel_id': r.student.hostel_id,
                    'present': 0, 'absent': 0, 'late': 0, 'on_leave': 0
                }
            summary[sid][r.status] = summary[sid].get(r.status, 0) + 1
        return Response(list(summary.values()))


class QRMarkStudentAttendanceView(APIView):
    """Called when student scans hostel entry QR."""
    def post(self, request):
        student_id = request.data.get('student_id')
        scan_type = request.data.get('scan_type', 'student_in')   # student_in / student_out
        today = timezone.now().date()
        now_time = timezone.now().time()

        # Log QR scan
        QRAttendanceLog.objects.create(
            scan_type=scan_type, scanned_by=str(student_id),
            reference_id=student_id,
            ip_address=request.META.get('REMOTE_ADDR'),
        )

        if scan_type == 'student_in':
            obj, created = StudentAttendance.objects.get_or_create(
                student_id=student_id, date=today,
                defaults={'status': 'present', 'check_in': now_time, 'qr_marked': True}
            )
            if not created and not obj.check_in:
                obj.check_in = now_time
                obj.qr_marked = True
                obj.save()
        else:
            try:
                obj = StudentAttendance.objects.get(student_id=student_id, date=today)
                obj.check_out = now_time
                obj.save()
            except StudentAttendance.DoesNotExist:
                pass

        return Response({'detail': 'Attendance marked', 'scan_type': scan_type, 'time': str(now_time)})


# ── Supervisor Attendance ────────────────────────────────────────

class SupervisorAttendanceListCreateView(generics.ListCreateAPIView):
    queryset = SupervisorAttendance.objects.select_related('supervisor').all()
    serializer_class = SupervisorAttendanceSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['supervisor', 'date', 'status']


class SupervisorAttendanceDetailView(generics.RetrieveUpdateAPIView):
    queryset = SupervisorAttendance.objects.all()
    serializer_class = SupervisorAttendanceSerializer


# ── Warden Status ────────────────────────────────────────────────

class WardenStatusListView(generics.ListAPIView):
    """Anyone can view warden status."""
    queryset = WardenStatus.objects.select_related('warden').all()
    serializer_class = WardenStatusSerializer


class WardenStatusUpdateView(APIView):
    """Warden updates own status."""
    def post(self, request):
        warden = request.user
        ws, _ = WardenStatus.objects.get_or_create(warden=warden)
        ws.status = request.data.get('status', 'available')
        ws.message = request.data.get('message', '')
        ws.save()
        return Response(WardenStatusSerializer(ws).data)


class QRAttendanceLogListView(generics.ListAPIView):
    queryset = QRAttendanceLog.objects.all()
    serializer_class = QRAttendanceLogSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['scan_type', 'scanned_at']
