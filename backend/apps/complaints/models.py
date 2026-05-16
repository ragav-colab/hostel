from django.db import models
from apps.students.models import Student

CATEGORY_CHOICES = [
    ('water','Water'),('electricity','Electricity'),('food','Food'),
    ('cleaning','Cleaning'),('internet','Internet'),('furniture','Furniture'),('other','Other'),
]
STATUS_CHOICES = [('pending','Pending'),('in_progress','In Progress'),('solved','Solved'),('closed','Closed')]

class Complaint(models.Model):
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='complaints')
    category = models.CharField(max_length=15, choices=CATEGORY_CHOICES)
    subject = models.CharField(max_length=200)
    description = models.TextField()
    image = models.ImageField(upload_to='complaints/', blank=True, null=True)
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='pending')
    assigned_to = models.CharField(max_length=100, blank=True)
    resolution_notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    resolved_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"[{self.category.upper()}] {self.subject} — {self.status}"

    class Meta:
        ordering = ['-created_at']
