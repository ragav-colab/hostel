from django.urls import path
from .views import LeaveListCreateView, LeaveDetailView, MyLeaveView, ReviewLeaveView

urlpatterns = [
    path('', LeaveListCreateView.as_view()),
    path('<int:pk>/', LeaveDetailView.as_view()),
    path('my/', MyLeaveView.as_view()),
    path('<int:pk>/review/', ReviewLeaveView.as_view()),
]
