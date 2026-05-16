from django.db import models
from apps.students.models import Student

class LeaveApplication(models.Model):
    LEAVE_TYPE = [('day','Day Leave'),('vacation','Vacation'),('emergency','Emergency')]
    STATUS = [('pending','Pending'),('approved','Approved'),('rejected','Rejected'),('cancelled','Cancelled')]

    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='leave_applications')
    leave_type = models.CharField(max_length=15, choices=LEAVE_TYPE)
    from_date = models.DateField()
    to_date = models.DateField()
    reason = models.TextField()
    destination = models.CharField(max_length=200, blank=True)
    parent_phone = models.CharField(max_length=15, blank=True)
    status = models.CharField(max_length=12, choices=STATUS, default='pending')
    reviewed_by = models.CharField(max_length=100, blank=True)
    review_notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)

    @property
    def days(self):
        return (self.to_date - self.from_date).days + 1

    def __str__(self):
        return f"{self.student.name} — {self.from_date} to {self.to_date} ({self.status})"

    class Meta:
        ordering = ['-created_at']
