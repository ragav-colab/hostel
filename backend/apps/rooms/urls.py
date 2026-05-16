from django.urls import path
from .views import BlockListCreateView, BlockDetailView, RoomListCreateView, RoomDetailView, AllocationListCreateView, AllocationDetailView, OccupancyStatsView

urlpatterns = [
    path('blocks/', BlockListCreateView.as_view()),
    path('blocks/<int:pk>/', BlockDetailView.as_view()),
    path('', RoomListCreateView.as_view()),
    path('<int:pk>/', RoomDetailView.as_view()),
    path('allocations/', AllocationListCreateView.as_view()),
    path('allocations/<int:pk>/', AllocationDetailView.as_view()),
    path('stats/', OccupancyStatsView.as_view()),
]
