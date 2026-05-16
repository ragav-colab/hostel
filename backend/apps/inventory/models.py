from django.db import models

CATEGORY_CHOICES = [
    ('rice', 'Rice & Grains'),
    ('vegetables', 'Vegetables'),
    ('oil', 'Oil & Fats'),
    ('milk', 'Milk & Dairy'),
    ('groceries', 'Groceries'),
    ('cleaning', 'Cleaning Products'),
    ('bathroom', 'Bathroom Supplies'),
    ('water', 'Water Cans'),
    ('stationery', 'Stationery'),
    ('gas', 'Gas Cylinders'),
    ('other', 'Other'),
]

UNIT_CHOICES = [
    ('kg', 'Kilograms'), ('g', 'Grams'), ('litre', 'Litres'),
    ('ml', 'Millilitres'), ('piece', 'Pieces'), ('box', 'Boxes'),
    ('can', 'Cans'), ('cylinder', 'Cylinders'), ('packet', 'Packets'),
]


class Supplier(models.Model):
    name = models.CharField(max_length=100)
    phone = models.CharField(max_length=15)
    email = models.EmailField(blank=True)
    address = models.TextField(blank=True)
    gst_number = models.CharField(max_length=20, blank=True)
    is_active = models.BooleanField(default=True)
    # Soft delete
    is_deleted = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def soft_delete(self):
        self.is_deleted = True
        self.is_active = False
        self.save()

    def revive(self):
        self.is_deleted = False
        self.is_active = True
        self.save()

    def __str__(self):
        return self.name


class InventoryItem(models.Model):
    name = models.CharField(max_length=100)
    category = models.CharField(max_length=15, choices=CATEGORY_CHOICES)
    unit = models.CharField(max_length=10, choices=UNIT_CHOICES, default='kg')
    current_stock = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    minimum_stock = models.DecimalField(max_digits=10, decimal_places=2, default=5,
                                        help_text='Alert when stock falls below this')
    price_per_unit = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    supplier = models.ForeignKey(Supplier, null=True, blank=True, on_delete=models.SET_NULL)
    description = models.TextField(blank=True)
    # Soft delete
    is_deleted = models.BooleanField(default=False)
    deleted_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    @property
    def is_low_stock(self):
        return self.current_stock <= self.minimum_stock

    def soft_delete(self):
        from django.utils import timezone
        self.is_deleted = True
        self.deleted_at = timezone.now()
        self.save()

    def revive(self):
        self.is_deleted = False
        self.deleted_at = None
        self.save()

    def __str__(self):
        return f"{self.name} ({self.current_stock} {self.unit})"

    class Meta:
        ordering = ['category', 'name']


class StockTransaction(models.Model):
    TRANSACTION_TYPE = [
        ('purchase', 'Purchase (In)'),
        ('usage', 'Usage (Out)'),
        ('wastage', 'Wastage'),
        ('return', 'Return to Supplier'),
        ('adjustment', 'Stock Adjustment'),
    ]

    item = models.ForeignKey(InventoryItem, on_delete=models.CASCADE, related_name='transactions')
    transaction_type = models.CharField(max_length=12, choices=TRANSACTION_TYPE)
    quantity = models.DecimalField(max_digits=10, decimal_places=2)
    unit_price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    total_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    supplier = models.ForeignKey(Supplier, null=True, blank=True, on_delete=models.SET_NULL)
    expiry_date = models.DateField(null=True, blank=True)
    invoice_number = models.CharField(max_length=50, blank=True)
    notes = models.TextField(blank=True)
    recorded_by = models.CharField(max_length=100, blank=True)
    transaction_date = models.DateField(auto_now_add=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        # Auto-update current_stock
        if self.pk is None:   # new record
            item = self.item
            if self.transaction_type in ('purchase', 'return', 'adjustment'):
                item.current_stock += self.quantity
            elif self.transaction_type in ('usage', 'wastage'):
                item.current_stock = max(0, item.current_stock - self.quantity)
            item.save()
        self.total_amount = self.quantity * self.unit_price
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.get_transaction_type_display()} — {self.item.name} x{self.quantity}"

    class Meta:
        ordering = ['-created_at']
