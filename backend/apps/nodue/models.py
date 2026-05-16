from django.db import models
from apps.students.models import Student

class NoDueCertificate(models.Model):
    STATUS_CHOICES = [('pending','Pending'),('cleared','Cleared'),('has_dues','Has Dues')]

    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='no_due_certificates')
    hostel_fee_cleared = models.BooleanField(default=False)
    mess_fee_cleared = models.BooleanField(default=False)
    damages_cleared = models.BooleanField(default=False)
    fine_cleared = models.BooleanField(default=False)
    hostel_fee_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    mess_fee_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    damages_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    fine_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    overall_status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    verified_by = models.CharField(max_length=100, blank=True)
    notes = models.TextField(blank=True)
    certificate_number = models.CharField(max_length=30, unique=True, blank=True)
    issued_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def save(self, *args, **kwargs):
        if not self.certificate_number:
            import datetime, random
            self.certificate_number = f"NDC{datetime.date.today().year}{random.randint(1000,9999)}"
        if all([self.hostel_fee_cleared, self.mess_fee_cleared, self.damages_cleared, self.fine_cleared]):
            self.overall_status = 'cleared'
        else:
            self.overall_status = 'has_dues'
        super().save(*args, **kwargs)

    def __str__(self):
        return f"NoDue — {self.student.name} ({self.overall_status})"

    class Meta:
        ordering = ['-created_at']
