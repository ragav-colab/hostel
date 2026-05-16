from django.urls import path
from .views import (EmployeeListCreateView, EmployeeDetailView,
                    EmployeeSoftDeleteView, EmployeeReviveView,
                    EmployeeAttendanceListCreateView, EmployeeAttendanceDetailView,
                    BulkAttendanceView, AttendanceSummaryView,
                    EmployeeSalaryListCreateView, EmployeeSalaryDetailView)

urlpatterns = [
    path('', EmployeeListCreateView.as_view()),
    path('<int:pk>/', EmployeeDetailView.as_view()),
    path('<int:pk>/delete/', EmployeeSoftDeleteView.as_view()),
    path('<int:pk>/revive/', EmployeeReviveView.as_view()),

    path('attendance/', EmployeeAttendanceListCreateView.as_view()),
    path('attendance/<int:pk>/', EmployeeAttendanceDetailView.as_view()),
    path('attendance/bulk/', BulkAttendanceView.as_view()),
    path('attendance/summary/', AttendanceSummaryView.as_view()),

    path('salary/', EmployeeSalaryListCreateView.as_view()),
    path('salary/<int:pk>/', EmployeeSalaryDetailView.as_view()),
]
