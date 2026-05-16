from django.contrib import admin
from .models import MessMenu, MessAttendance, MessBill, FoodFeedback

admin.site.register(MessMenu)
admin.site.register(MessBill)
admin.site.register(FoodFeedback)
