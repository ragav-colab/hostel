from django.db import models
from apps.students.models import Student

class HostelFee(models.Model):
    STATUS_CHOICES = [('pending', 'Pending'), ('paid', 'Paid'), ('partial', 'Partial'), ('waived', 'Waived')]

    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='hostel_fees')
    academic_year = models.CharField(max_length=10)  # e.g. 2025-26
    semester = models.IntegerField(choices=[(1, 'Sem 1'), (2, 'Sem 2')])
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    discount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    amount_paid = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    due_date = models.DateField()
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    payment_date = models.DateField(null=True, blank=True)
    razorpay_order_id = models.CharField(max_length=100, blank=True)
    razorpay_payment_id = models.CharField(max_length=100, blank=True)
    fine = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    fine_reason = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    @property
    def net_amount(self):
        return self.amount - self.discount + self.fine

    @property
    def balance(self):
        return self.net_amount - self.amount_paid

    def __str__(self):
        return f"{self.student.name} — {self.academic_year} Sem{self.semester}"

    class Meta:
        ordering = ['-created_at']

class FeeReductionRequest(models.Model):
    STATUS_CHOICES = [('pending', 'Pending'), ('approved', 'Approved'), ('rejected', 'Rejected')]

    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='fee_reduction_requests')
    hostel_fee = models.ForeignKey(HostelFee, on_delete=models.CASCADE, related_name='reduction_requests')
    requested_reduction = models.DecimalField(max_digits=10, decimal_places=2)
    reason = models.TextField()
    document = models.FileField(upload_to='fee_reductions/', blank=True, null=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    reviewed_by = models.CharField(max_length=100, blank=True)
    review_notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"{self.student.name} — ₹{self.requested_reduction} reduction ({self.status})"

    class Meta:
        ordering = ['-created_at']
