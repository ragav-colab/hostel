from rest_framework import generics, filters
from django_filters.rest_framework import DjangoFilterBackend
from .models import Notice
from .serializers import NoticeSerializer

class NoticeListCreateView(generics.ListCreateAPIView):
    queryset = Notice.objects.filter(is_active=True)
    serializer_class = NoticeSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['notice_type', 'target']
    search_fields = ['title', 'content']

class NoticeDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Notice.objects.all()
    serializer_class = NoticeSerializer
