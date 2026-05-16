from django.db import models
from apps.students.models import Student

DAY_CHOICES = [(d, d) for d in ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']]
MEAL_CHOICES = [('breakfast','Breakfast'),('lunch','Lunch'),('snacks','Snacks'),('dinner','Dinner')]

class MessMenu(models.Model):
    day = models.CharField(max_length=10, choices=DAY_CHOICES)
    meal = models.CharField(max_length=10, choices=MEAL_CHOICES)
    items = models.TextField()
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ['day', 'meal']
        ordering = ['day', 'meal']

    def __str__(self):
        return f"{self.day} {self.meal}"

class MessAttendance(models.Model):
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='mess_attendance')
    date = models.DateField()
    meal = models.CharField(max_length=10, choices=MEAL_CHOICES)
    present = models.BooleanField(default=True)

    class Meta:
        unique_together = ['student', 'date', 'meal']

class MessBill(models.Model):
    STATUS_CHOICES = [('pending','Pending'),('paid','Paid'),('waived','Waived')]

    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='mess_bills')
    month = models.IntegerField()
    year = models.IntegerField()
    total_days = models.IntegerField(default=0)
    amount_per_day = models.DecimalField(max_digits=8, decimal_places=2, default=150)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    amount_paid = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    generated_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ['student', 'month', 'year']

    def __str__(self):
        return f"{self.student.name} — {self.month}/{self.year}"

class FoodFeedback(models.Model):
    RATING_CHOICES = [(i, i) for i in range(1, 6)]
    student = models.ForeignKey(Student, on_delete=models.CASCADE)
    date = models.DateField()
    meal = models.CharField(max_length=10, choices=MEAL_CHOICES)
    rating = models.IntegerField(choices=RATING_CHOICES)
    comment = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.student.name} — {self.meal} {self.date} ({self.rating}★)"
