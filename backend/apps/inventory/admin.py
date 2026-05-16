from django.contrib import admin
from .models import Supplier, InventoryItem, StockTransaction


@admin.register(Supplier)
class SupplierAdmin(admin.ModelAdmin):
    list_display = ['name', 'phone', 'email', 'is_active', 'is_deleted']
    list_filter = ['is_active', 'is_deleted']
    search_fields = ['name', 'phone']


@admin.register(InventoryItem)
class InventoryItemAdmin(admin.ModelAdmin):
    list_display = ['name', 'category', 'current_stock', 'minimum_stock', 'unit',
                    'price_per_unit', 'is_low_stock', 'is_deleted']
    list_filter = ['category', 'is_deleted']
    search_fields = ['name']

    def is_low_stock(self, obj):
        return obj.is_low_stock
    is_low_stock.boolean = True


@admin.register(StockTransaction)
class StockTransactionAdmin(admin.ModelAdmin):
    list_display = ['item', 'transaction_type', 'quantity', 'unit_price',
                    'total_amount', 'transaction_date', 'recorded_by']
    list_filter = ['transaction_type', 'transaction_date']
    search_fields = ['item__name', 'invoice_number']
