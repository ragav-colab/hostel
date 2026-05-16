from rest_framework import generics, filters, status
from rest_framework.views import APIView
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from django.utils import timezone
from .models import Employee, EmployeeAttendance, EmployeeSalary
from .serializers import (EmployeeSerializer, EmployeeListSerializer,
                           EmployeeAttendanceSerializer, EmployeeSalarySerializer)


class EmployeeListCreateView(generics.ListCreateAPIView):
    """List active (non-deleted) employees or create new."""
    serializer_class = EmployeeListSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['role', 'shift', 'status']
    search_fields = ['name', 'emp_id', 'phone']
    ordering_fields = ['name', 'joining_date']

    def get_queryset(self):
        # By default only non-deleted; pass ?include_deleted=1 to see all
        qs = Employee.objects.all()
        if self.request.query_params.get('include_deleted') != '1':
            qs = qs.filter(is_deleted=False)
        return qs

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return EmployeeSerializer
        return EmployeeListSerializer


class EmployeeDetailView(generics.RetrieveUpdateAPIView):
    queryset = Employee.objects.all()
    serializer_class = EmployeeSerializer


class EmployeeSoftDeleteView(APIView):
    """Soft-delete an employee (sets is_deleted=True, status=inactive)."""
    def delete(self, request, pk):
        try:
            emp = Employee.objects.get(pk=pk)
            emp.soft_delete()
            return Response({'detail': f'{emp.name} deactivated (soft-deleted).'})
        except Employee.DoesNotExist:
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)


class EmployeeReviveView(APIView):
    """Revive a soft-deleted employee."""
    def post(self, request, pk):
        try:
            emp = Employee.objects.get(pk=pk, is_deleted=True)
            emp.revive()
            return Response({'detail': f'{emp.name} revived successfully.'})
        except Employee.DoesNotExist:
            return Response({'error': 'Not found or not deleted'}, status=status.HTTP_404_NOT_FOUND)


# ── Attendance ──────────────────────────────────────────────────

class EmployeeAttendanceListCreateView(generics.ListCreateAPIView):
    queryset = EmployeeAttendance.objects.select_related('employee').all()
    serializer_class = EmployeeAttendanceSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['employee', 'date', 'status']
    search_fields = ['employee__name', 'employee__emp_id']


class EmployeeAttendanceDetailView(generics.RetrieveUpdateAPIView):
    queryset = EmployeeAttendance.objects.all()
    serializer_class = EmployeeAttendanceSerializer


class BulkAttendanceView(APIView):
    """Mark attendance for multiple employees at once."""
    def post(self, request):
        records = request.data.get('records', [])
        created, updated = 0, 0
        for rec in records:
            obj, is_new = EmployeeAttendance.objects.update_or_create(
                employee_id=rec['employee'], date=rec['date'],
                defaults={
                    'status': rec.get('status', 'present'),
                    'check_in': rec.get('check_in'),
                    'check_out': rec.get('check_out'),
                    'notes': rec.get('notes', ''),
                }
            )
            if is_new:
                created += 1
            else:
                updated += 1
        return Response({'created': created, 'updated': updated})


class AttendanceSummaryView(APIView):
    """Monthly attendance summary for all employees."""
    def get(self, request):
        month = int(request.query_params.get('month', timezone.now().month))
        year = int(request.query_params.get('year', timezone.now().year))
        records = EmployeeAttendance.objects.filter(date__month=month, date__year=year)
        summary = {}
        for r in records:
            eid = r.employee_id
            if eid not in summary:
                summary[eid] = {'employee_id': eid, 'name': r.employee.name,
                                 'emp_id': r.employee.emp_id, 'present': 0,
                                 'absent': 0, 'half_day': 0, 'on_leave': 0}
            summary[eid][r.status] = summary[eid].get(r.status, 0) + 1
        return Response(list(summary.values()))


# ── Salary ──────────────────────────────────────────────────────

class EmployeeSalaryListCreateView(generics.ListCreateAPIView):
    queryset = EmployeeSalary.objects.select_related('employee').all()
    serializer_class = EmployeeSalarySerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['employee', 'month', 'year', 'status']


class EmployeeSalaryDetailView(generics.RetrieveUpdateAPIView):
    queryset = EmployeeSalary.objects.all()
    serializer_class = EmployeeSalarySerializer
