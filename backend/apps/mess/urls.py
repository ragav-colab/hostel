from django.urls import path
from .views import *

urlpatterns = [
    path('menu/', MessMenuListView.as_view()),
    path('menu/<int:pk>/', MessMenuDetailView.as_view()),
    path('attendance/', MessAttendanceListView.as_view()),
    path('bills/', MessBillListView.as_view()),
    path('bills/<int:pk>/', MessBillDetailView.as_view()),
    path('feedback/', FoodFeedbackListView.as_view()),
]
