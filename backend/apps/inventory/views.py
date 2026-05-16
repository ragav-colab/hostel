from rest_framework import generics, filters, status
from rest_framework.views import APIView
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from .models import Supplier, InventoryItem, StockTransaction
from .serializers import SupplierSerializer, InventoryItemSerializer, StockTransactionSerializer


class SupplierListCreateView(generics.ListCreateAPIView):
    serializer_class = SupplierSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ['name', 'phone']

    def get_queryset(self):
        qs = Supplier.objects.all()
        if self.request.query_params.get('include_deleted') != '1':
            qs = qs.filter(is_deleted=False)
        return qs


class SupplierDetailView(generics.RetrieveUpdateAPIView):
    queryset = Supplier.objects.all()
    serializer_class = SupplierSerializer


class SupplierSoftDeleteView(APIView):
    def delete(self, request, pk):
        try:
            s = Supplier.objects.get(pk=pk)
            s.soft_delete()
            return Response({'detail': 'Supplier deactivated.'})
        except Supplier.DoesNotExist:
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)


class SupplierReviveView(APIView):
    def post(self, request, pk):
        try:
            s = Supplier.objects.get(pk=pk, is_deleted=True)
            s.revive()
            return Response({'detail': 'Supplier revived.'})
        except Supplier.DoesNotExist:
            return Response({'error': 'Not found or not deleted'}, status=status.HTTP_404_NOT_FOUND)


class InventoryItemListCreateView(generics.ListCreateAPIView):
    serializer_class = InventoryItemSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['category', 'supplier']
    search_fields = ['name']

    def get_queryset(self):
        qs = InventoryItem.objects.all()
        if self.request.query_params.get('include_deleted') != '1':
            qs = qs.filter(is_deleted=False)
        if self.request.query_params.get('low_stock') == '1':
            from django.db.models import F
            qs = qs.filter(current_stock__lte=F('minimum_stock'))
        return qs


class InventoryItemDetailView(generics.RetrieveUpdateAPIView):
    queryset = InventoryItem.objects.all()
    serializer_class = InventoryItemSerializer


class InventoryItemSoftDeleteView(APIView):
    def delete(self, request, pk):
        try:
            item = InventoryItem.objects.get(pk=pk)
            item.soft_delete()
            return Response({'detail': 'Item deactivated.'})
        except InventoryItem.DoesNotExist:
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)


class InventoryItemReviveView(APIView):
    def post(self, request, pk):
        try:
            item = InventoryItem.objects.get(pk=pk, is_deleted=True)
            item.revive()
            return Response({'detail': 'Item revived.'})
        except InventoryItem.DoesNotExist:
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)


class StockTransactionListCreateView(generics.ListCreateAPIView):
    queryset = StockTransaction.objects.select_related('item', 'supplier').all()
    serializer_class = StockTransactionSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['item', 'transaction_type', 'transaction_date', 'supplier']
    search_fields = ['item__name', 'invoice_number']


class StockTransactionDetailView(generics.RetrieveAPIView):
    queryset = StockTransaction.objects.all()
    serializer_class = StockTransactionSerializer


class LowStockAlertsView(APIView):
    def get(self, request):
        from django.db.models import F
        items = InventoryItem.objects.filter(
            is_deleted=False, current_stock__lte=F('minimum_stock')
        )
        return Response(InventoryItemSerializer(items, many=True).data)


class InventoryDashboardView(APIView):
    def get(self, request):
        from django.db.models import Sum, F
        total_items = InventoryItem.objects.filter(is_deleted=False).count()
        low_stock = InventoryItem.objects.filter(
            is_deleted=False, current_stock__lte=F('minimum_stock')
        ).count()
        total_value = InventoryItem.objects.filter(is_deleted=False).aggregate(
            v=Sum(F('current_stock') * F('price_per_unit'))
        )['v'] or 0
        recent = StockTransaction.objects.order_by('-created_at')[:5]
        return Response({
            'total_items': total_items,
            'low_stock_count': low_stock,
            'total_value': float(total_value),
            'recent_transactions': StockTransactionSerializer(recent, many=True).data,
        })
