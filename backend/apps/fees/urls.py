from django.urls import path
from .views import *

urlpatterns = [
    path('', HostelFeeListCreateView.as_view()),
    path('<int:pk>/', HostelFeeDetailView.as_view()),
    path('my/', MyFeesView.as_view()),
    path('summary/', FeeSummaryView.as_view()),
    path('reductions/', FeeReductionListCreateView.as_view()),
    path('reductions/<int:pk>/', FeeReductionDetailView.as_view()),
    path('reductions/<int:pk>/review/', ApproveFeeReductionView.as_view()),
]
