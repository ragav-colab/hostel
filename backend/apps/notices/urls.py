from django.urls import path
from .views import NoticeListCreateView, NoticeDetailView

urlpatterns = [
    path('', NoticeListCreateView.as_view()),
    path('<int:pk>/', NoticeDetailView.as_view()),
]
