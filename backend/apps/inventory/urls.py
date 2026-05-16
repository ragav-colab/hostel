from django.urls import path
from .views import (SupplierListCreateView, SupplierDetailView,
                    SupplierSoftDeleteView, SupplierReviveView,
                    InventoryItemListCreateView, InventoryItemDetailView,
                    InventoryItemSoftDeleteView, InventoryItemReviveView,
                    StockTransactionListCreateView, StockTransactionDetailView,
                    LowStockAlertsView, InventoryDashboardView)

urlpatterns = [
    path('suppliers/', SupplierListCreateView.as_view()),
    path('suppliers/<int:pk>/', SupplierDetailView.as_view()),
    path('suppliers/<int:pk>/delete/', SupplierSoftDeleteView.as_view()),
    path('suppliers/<int:pk>/revive/', SupplierReviveView.as_view()),

    path('items/', InventoryItemListCreateView.as_view()),
    path('items/<int:pk>/', InventoryItemDetailView.as_view()),
    path('items/<int:pk>/delete/', InventoryItemSoftDeleteView.as_view()),
    path('items/<int:pk>/revive/', InventoryItemReviveView.as_view()),

    path('transactions/', StockTransactionListCreateView.as_view()),
    path('transactions/<int:pk>/', StockTransactionDetailView.as_view()),

    path('low-stock/', LowStockAlertsView.as_view()),
    path('dashboard/', InventoryDashboardView.as_view()),
]
