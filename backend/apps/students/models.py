from django.db import models
from apps.accounts.models import User

class Student(models.Model):
    YEAR_CHOICES = [(i, f'Year {i}') for i in range(1, 6)]
    GENDER_CHOICES = [('M', 'Male'), ('F', 'Female'), ('O', 'Other')]
    STATUS_CHOICES = [('active', 'Active'), ('vacated', 'Vacated'), ('suspended', 'Suspended')]

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='student_profile', null=True, blank=True)
    hostel_id = models.CharField(max_length=20, unique=True, editable=False)
    name = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=15)
    gender = models.CharField(max_length=1, choices=GENDER_CHOICES, default='M')
    department = models.CharField(max_length=100)
    year = models.IntegerField(choices=YEAR_CHOICES, default=1)
    roll_number = models.CharField(max_length=20, unique=True)
    dob = models.DateField(null=True, blank=True)
    photo = models.ImageField(upload_to='students/photos/', blank=True, null=True)
    id_proof = models.FileField(upload_to='students/id_proofs/', blank=True, null=True)
    address = models.TextField(blank=True)

    # Parent details
    parent_name = models.CharField(max_length=100, blank=True)
    parent_phone = models.CharField(max_length=15, blank=True)
    parent_relation = models.CharField(max_length=50, blank=True, default='Parent')

    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='active')
    joining_date = models.DateField(auto_now_add=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def save(self, *args, **kwargs):
        if not self.hostel_id:
            import datetime
            year = datetime.date.today().year
            count = Student.objects.count() + 1
            self.hostel_id = f"EH{year}{count:04d}"
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.hostel_id} — {self.name}"

    class Meta:
        ordering = ['-created_at']
