from django.db import models

class Notice(models.Model):
    TYPE_CHOICES = [('general','General'),('emergency','Emergency'),('fee','Fee'),('mess','Mess'),('leave','Leave')]
    TARGET_CHOICES = [('all','All'),('block_a','Block A'),('block_b','Block B'),('year1','Year 1'),('year2','Year 2'),('year3','Year 3')]

    title = models.CharField(max_length=200)
    content = models.TextField()
    notice_type = models.CharField(max_length=15, choices=TYPE_CHOICES, default='general')
    target = models.CharField(max_length=20, choices=TARGET_CHOICES, default='all')
    posted_by = models.CharField(max_length=100)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return self.title

    class Meta:
        ordering = ['-created_at']
