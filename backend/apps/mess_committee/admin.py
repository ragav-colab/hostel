from django.contrib import admin
from .models import MessCommittee, MessCommitteeMember, CommitteeMeeting, MessSuggestion


@admin.register(MessCommittee)
class MessCommitteeAdmin(admin.ModelAdmin):
    list_display = ['name', 'academic_year', 'is_active', 'formed_date']
    list_filter = ['is_active', 'academic_year']


@admin.register(MessCommitteeMember)
class MessCommitteeMemberAdmin(admin.ModelAdmin):
    list_display = ['student', 'committee', 'role', 'is_deleted', 'joined_at']
    list_filter = ['role', 'is_deleted', 'committee']
    search_fields = ['student__name', 'student__hostel_id']
    actions = ['remove_members', 'revive_members']

    def remove_members(self, request, queryset):
        for m in queryset:
            m.soft_delete(removed_by=request.user.username)
    remove_members.short_description = 'Soft-remove selected members'

    def revive_members(self, request, queryset):
        for m in queryset:
            m.revive()
    revive_members.short_description = 'Revive selected members'


@admin.register(CommitteeMeeting)
class CommitteeMeetingAdmin(admin.ModelAdmin):
    list_display = ['title', 'committee', 'meeting_date', 'status']
    list_filter = ['status']


admin.site.register(MessSuggestion)
