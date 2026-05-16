from django.urls import path
from .views import StudentListCreateView, StudentDetailView, MyProfileView

urlpatterns = [
    path('', StudentListCreateView.as_view(), name='students'),
    path('<int:pk>/', StudentDetailView.as_view(), name='student-detail'),
    path('my-profile/', MyProfileView.as_view(), name='my-profile'),
]
