from django.db import models
from apps.students.models import Student

COMMITTEE_ROLE_CHOICES = [
    ('member', 'Member'),
    ('head', 'Head of Committee'),
    ('secretary', 'Secretary'),
]


class MessCommittee(models.Model):
    """A named committee session (e.g. 2025-26 Mess Committee)."""
    name = models.CharField(max_length=100, default='Mess Committee')
    academic_year = models.CharField(max_length=10)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    formed_date = models.DateField(auto_now_add=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} — {self.academic_year}"

    class Meta:
        ordering = ['-created_at']


class MessCommitteeMember(models.Model):
    """
    Dynamic role assignment.
    - Supervisor adds students to committee → role assigned automatically.
    - Supervisor removes → is_deleted=True (soft delete), permissions auto-revoked.
    - Revival: set is_deleted=False (overwrite).
    """
    committee = models.ForeignKey(MessCommittee, on_delete=models.CASCADE, related_name='members')
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='committee_memberships')
    role = models.CharField(max_length=12, choices=COMMITTEE_ROLE_CHOICES, default='member')

    # Soft delete / revival
    is_deleted = models.BooleanField(default=False)
    deleted_at = models.DateTimeField(null=True, blank=True)
    removed_by = models.CharField(max_length=100, blank=True)
    removal_reason = models.TextField(blank=True)

    joined_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ['committee', 'student']
        ordering = ['role', 'joined_at']

    def soft_delete(self, removed_by='', reason=''):
        from django.utils import timezone
        self.is_deleted = True
        self.deleted_at = timezone.now()
        self.removed_by = removed_by
        self.removal_reason = reason
        self.save()
        # Auto-revoke any messed-up RBAC — update student's role back to 'student'
        # (if using JWT roles, invalidation happens on next login)

    def revive(self):
        """Overwrite soft-delete — revival logic."""
        self.is_deleted = False
        self.deleted_at = None
        self.removed_by = ''
        self.removal_reason = ''
        self.save()

    @property
    def is_active(self):
        return not self.is_deleted

    def __str__(self):
        status = 'REMOVED' if self.is_deleted else 'ACTIVE'
        return f"{self.student.name} — {self.get_role_display()} [{status}]"


class CommitteeMeeting(models.Model):
    STATUS_CHOICES = [('scheduled', 'Scheduled'), ('completed', 'Completed'), ('cancelled', 'Cancelled')]

    committee = models.ForeignKey(MessCommittee, on_delete=models.CASCADE, related_name='meetings')
    title = models.CharField(max_length=200)
    agenda = models.TextField(blank=True)
    minutes = models.TextField(blank=True)
    meeting_date = models.DateTimeField()
    venue = models.CharField(max_length=100, default='Mess Hall')
    status = models.CharField(max_length=12, choices=STATUS_CHOICES, default='scheduled')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} — {self.meeting_date.date()}"

    class Meta:
        ordering = ['-meeting_date']


class MessSuggestion(models.Model):
    STATUS_CHOICES = [('pending', 'Pending'), ('reviewed', 'Reviewed'), ('implemented', 'Implemented')]

    member = models.ForeignKey(MessCommitteeMember, on_delete=models.CASCADE, related_name='suggestions')
    title = models.CharField(max_length=200)
    description = models.TextField()
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='pending')
    supervisor_response = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} by {self.member.student.name}"

    class Meta:
        ordering = ['-created_at']
