from django.urls import path
from .views import NoDueListCreateView, NoDueDetailView, MyNoDueView

urlpatterns = [
    path('', NoDueListCreateView.as_view()),
    path('<int:pk>/', NoDueDetailView.as_view()),
    path('my/', MyNoDueView.as_view()),
]
