from django.db import models
from apps.students.models import Student
from apps.accounts.models import User

STATUS_CHOICES = [('present', 'Present'), ('absent', 'Absent'), ('late', 'Late'), ('on_leave', 'On Leave')]


class StudentAttendance(models.Model):
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='hostel_attendance')
    date = models.DateField()
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='present')
    check_in = models.TimeField(null=True, blank=True)
    check_out = models.TimeField(null=True, blank=True)
    is_late = models.BooleanField(default=False)
    late_minutes = models.IntegerField(default=0)
    qr_marked = models.BooleanField(default=False)
    notes = models.TextField(blank=True)
    marked_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['student', 'date']
        ordering = ['-date']

    def __str__(self):
        return f"{self.student.name} — {self.date} ({self.status})"


class SupervisorAttendance(models.Model):
    supervisor = models.ForeignKey(User, on_delete=models.CASCADE,
                                   related_name='supervisor_attendance',
                                   limit_choices_to={'role': 'supervisor'})
    date = models.DateField()
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='present')
    login_time = models.TimeField(null=True, blank=True)
    logout_time = models.TimeField(null=True, blank=True)
    notes = models.TextField(blank=True)
    marked_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['supervisor', 'date']
        ordering = ['-date']


WARDEN_STATUS_CHOICES = [
    ('available', 'Available in Hostel'),
    ('out', 'Out of Hostel'),
    ('busy', 'Busy'),
    ('on_leave', 'On Leave'),
]


class WardenStatus(models.Model):
    """Real-time warden availability — visible to all students."""
    warden = models.OneToOneField(User, on_delete=models.CASCADE,
                                  related_name='warden_status',
                                  limit_choices_to={'role': 'warden'})
    status = models.CharField(max_length=15, choices=WARDEN_STATUS_CHOICES, default='available')
    message = models.CharField(max_length=200, blank=True,
                               help_text='Optional status message, e.g. "Back at 5 PM"')
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-updated_at']

    def __str__(self):
        return f"{self.warden.username} — {self.status}"


class QRAttendanceLog(models.Model):
    """Log every QR scan for audit."""
    SCAN_TYPE = [('student_in', 'Student In'), ('student_out', 'Student Out'),
                 ('employee', 'Employee'), ('supervisor', 'Supervisor')]

    scan_type = models.CharField(max_length=15, choices=SCAN_TYPE)
    scanned_by = models.CharField(max_length=100)   # username or emp_id
    reference_id = models.IntegerField()             # student.id or employee.id
    scanned_at = models.DateTimeField(auto_now_add=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    device_info = models.CharField(max_length=200, blank=True)

    class Meta:
        ordering = ['-scanned_at']
