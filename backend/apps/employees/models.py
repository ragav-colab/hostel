from django.db import models

ROLE_CHOICES = [
    ('cooking', 'Cooking Staff'),
    ('mess_worker', 'Mess Worker'),
    ('housekeeping', 'Housekeeping'),
    ('bathroom', 'Bathroom Cleaning'),
    ('security', 'Security'),
    ('maintenance', 'Maintenance'),
    ('admin', 'Admin Staff'),
]

SHIFT_CHOICES = [
    ('morning', 'Morning (6AM–2PM)'),
    ('afternoon', 'Afternoon (2PM–10PM)'),
    ('night', 'Night (10PM–6AM)'),
    ('full', 'Full Day'),
]

STATUS_CHOICES = [
    ('active', 'Active'),
    ('inactive', 'Inactive'),   # soft-deleted
    ('on_leave', 'On Leave'),
]


class Employee(models.Model):
    emp_id = models.CharField(max_length=20, unique=True, editable=False)
    name = models.CharField(max_length=100)
    phone = models.CharField(max_length=15)
    email = models.EmailField(blank=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES)
    shift = models.CharField(max_length=15, choices=SHIFT_CHOICES, default='morning')
    salary = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    address = models.TextField(blank=True)
    aadhar_number = models.CharField(max_length=20, blank=True)
    joining_date = models.DateField(auto_now_add=True)
    status = models.CharField(max_length=12, choices=STATUS_CHOICES, default='active')
    photo = models.ImageField(upload_to='employees/photos/', blank=True, null=True)
    # Soft delete
    is_deleted = models.BooleanField(default=False)
    deleted_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def save(self, *args, **kwargs):
        if not self.emp_id:
            import datetime
            year = datetime.date.today().year
            count = Employee.objects.count() + 1
            self.emp_id = f"EMP{year}{count:04d}"
        super().save(*args, **kwargs)

    # Soft delete
    def soft_delete(self):
        from django.utils import timezone
        self.is_deleted = True
        self.status = 'inactive'
        self.deleted_at = timezone.now()
        self.save()

    # Revival
    def revive(self):
        self.is_deleted = False
        self.status = 'active'
        self.deleted_at = None
        self.save()

    def __str__(self):
        return f"{self.emp_id} — {self.name} ({self.get_role_display()})"

    class Meta:
        ordering = ['-created_at']


class EmployeeAttendance(models.Model):
    STATUS_CHOICES = [('present', 'Present'), ('absent', 'Absent'), ('half_day', 'Half Day'), ('on_leave', 'On Leave')]

    employee = models.ForeignKey(Employee, on_delete=models.CASCADE, related_name='attendance_records')
    date = models.DateField()
    status = models.CharField(max_length=12, choices=STATUS_CHOICES, default='present')
    check_in = models.TimeField(null=True, blank=True)
    check_out = models.TimeField(null=True, blank=True)
    qr_marked = models.BooleanField(default=False)
    notes = models.TextField(blank=True)
    marked_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['employee', 'date']
        ordering = ['-date']

    def __str__(self):
        return f"{self.employee.name} — {self.date} ({self.status})"


class EmployeeSalary(models.Model):
    STATUS_CHOICES = [('pending', 'Pending'), ('paid', 'Paid')]

    employee = models.ForeignKey(Employee, on_delete=models.CASCADE, related_name='salary_records')
    month = models.IntegerField()
    year = models.IntegerField()
    base_salary = models.DecimalField(max_digits=10, decimal_places=2)
    days_present = models.IntegerField(default=0)
    days_absent = models.IntegerField(default=0)
    deductions = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    bonus = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    net_salary = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    paid_date = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['employee', 'month', 'year']

    def __str__(self):
        return f"{self.employee.name} — {self.month}/{self.year} ₹{self.net_salary}"
