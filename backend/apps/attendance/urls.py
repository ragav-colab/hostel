from django.urls import path
from .views import (StudentAttendanceListCreateView, StudentAttendanceDetailView,
                    StudentAttendanceSummaryView, QRMarkStudentAttendanceView,
                    SupervisorAttendanceListCreateView, SupervisorAttendanceDetailView,
                    WardenStatusListView, WardenStatusUpdateView, QRAttendanceLogListView)

urlpatterns = [
    # Student attendance
    path('students/', StudentAttendanceListCreateView.as_view()),
    path('students/<int:pk>/', StudentAttendanceDetailView.as_view()),
    path('students/summary/', StudentAttendanceSummaryView.as_view()),
    path('students/qr/', QRMarkStudentAttendanceView.as_view()),

    # Supervisor attendance
    path('supervisors/', SupervisorAttendanceListCreateView.as_view()),
    path('supervisors/<int:pk>/', SupervisorAttendanceDetailView.as_view()),

    # Warden status
    path('warden-status/', WardenStatusListView.as_view()),
    path('warden-status/update/', WardenStatusUpdateView.as_view()),

    # QR logs
    path('qr-logs/', QRAttendanceLogListView.as_view()),
]
