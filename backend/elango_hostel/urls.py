from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from rest_framework_simplejwt.views import TokenRefreshView
from drf_yasg.views import get_schema_view
from drf_yasg import openapi
from rest_framework import permissions

schema_view = get_schema_view(
    openapi.Info(
        title="Elango Hostel API",
        default_version='v1',
        description="Elango Hostel Smart Management System — Bharathiar University",
        contact=openapi.Contact(email="admin@elangohostel.com"),
    ),
    public=True,
    permission_classes=[permissions.AllowAny],
)

urlpatterns = [
    path('admin/', admin.site.urls),

    # API Docs
    path('api/docs/', schema_view.with_ui('swagger', cache_timeout=0), name='schema-swagger-ui'),
    path('api/redoc/', schema_view.with_ui('redoc', cache_timeout=0), name='schema-redoc'),

    # Auth
    path('api/auth/', include('apps.accounts.urls')),
    path('api/auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # App APIs
    path('api/students/', include('apps.students.urls')),
    path('api/rooms/', include('apps.rooms.urls')),
    path('api/fees/', include('apps.fees.urls')),
    path('api/mess/', include('apps.mess.urls')),
    path('api/complaints/', include('apps.complaints.urls')),
    path('api/notices/', include('apps.notices.urls')),
    path('api/leave/', include('apps.leave.urls')),
    path('api/nodue/', include('apps.nodue.urls')),
    path('api/employees/', include('apps.employees.urls')),
    path('api/attendance/', include('apps.attendance.urls')),
    path('api/inventory/', include('apps.inventory.urls')),
    path('api/mess-committee/', include('apps.mess_committee.urls')),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
