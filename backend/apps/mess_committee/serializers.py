from rest_framework import serializers
from .models import MessCommittee, MessCommitteeMember, CommitteeMeeting, MessSuggestion


class MessCommitteeSerializer(serializers.ModelSerializer):
    active_member_count = serializers.SerializerMethodField()

    class Meta:
        model = MessCommittee
        fields = '__all__'

    def get_active_member_count(self, obj):
        return obj.members.filter(is_deleted=False).count()


class MessCommitteeMemberSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.name', read_only=True)
    student_hostel_id = serializers.CharField(source='student.hostel_id', read_only=True)
    student_department = serializers.CharField(source='student.department', read_only=True)
    student_year = serializers.IntegerField(source='student.year', read_only=True)
    role_display = serializers.CharField(source='get_role_display', read_only=True)
    is_active = serializers.ReadOnlyField()

    class Meta:
        model = MessCommitteeMember
        fields = '__all__'
        read_only_fields = ['is_deleted', 'deleted_at', 'removed_by', 'joined_at', 'updated_at']


class CommitteeMeetingSerializer(serializers.ModelSerializer):
    class Meta:
        model = CommitteeMeeting
        fields = '__all__'


class MessSuggestionSerializer(serializers.ModelSerializer):
    member_name = serializers.CharField(source='member.student.name', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model = MessSuggestion
        fields = '__all__'
