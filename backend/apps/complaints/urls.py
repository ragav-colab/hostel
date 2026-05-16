from django.urls import path
from .views import ComplaintListCreateView, ComplaintDetailView, MyComplaintsView

urlpatterns = [
    path('', ComplaintListCreateView.as_view()),
    path('<int:pk>/', ComplaintDetailView.as_view()),
    path('my/', MyComplaintsView.as_view()),
]
