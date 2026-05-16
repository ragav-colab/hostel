from rest_framework import generics, filters, status
from rest_framework.views import APIView
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from .models import MessCommittee, MessCommitteeMember, CommitteeMeeting, MessSuggestion
from .serializers import (MessCommitteeSerializer, MessCommitteeMemberSerializer,
                           CommitteeMeetingSerializer, MessSuggestionSerializer)


# ── Committee ────────────────────────────────────────────────────

class MessCommitteeListCreateView(generics.ListCreateAPIView):
    queryset = MessCommittee.objects.all()
    serializer_class = MessCommitteeSerializer


class MessCommitteeDetailView(generics.RetrieveUpdateAPIView):
    queryset = MessCommittee.objects.all()
    serializer_class = MessCommitteeSerializer


# ── Members ──────────────────────────────────────────────────────

class CommitteeMemberListCreateView(generics.ListCreateAPIView):
    """
    Supervisor adds student to committee → POST.
    Active members listed by default; pass ?include_removed=1 for all.
    """
    serializer_class = MessCommitteeMemberSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    filterset_fields = ['committee', 'role']
    search_fields = ['student__name', 'student__hostel_id']

    def get_queryset(self):
        qs = MessCommitteeMember.objects.select_related('student', 'committee').all()
        if self.request.query_params.get('include_removed') != '1':
            qs = qs.filter(is_deleted=False)
        return qs


class CommitteeMemberDetailView(generics.RetrieveUpdateAPIView):
    queryset = MessCommitteeMember.objects.all()
    serializer_class = MessCommitteeMemberSerializer


class RemoveMemberView(APIView):
    """Soft-delete (remove) a member → permissions auto-revoked."""
    def post(self, request, pk):
        try:
            member = MessCommitteeMember.objects.get(pk=pk)
            removed_by = request.user.get_full_name() or request.user.username
            reason = request.data.get('reason', '')
            member.soft_delete(removed_by=removed_by, reason=reason)
            return Response({'detail': f'{member.student.name} removed from committee.'})
        except MessCommitteeMember.DoesNotExist:
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)


class ReviveMemberView(APIView):
    """Revival — overwrite soft-delete, restore permissions."""
    def post(self, request, pk):
        try:
            member = MessCommitteeMember.objects.get(pk=pk)
            member.revive()
            return Response({'detail': f'{member.student.name} re-added to committee.'})
        except MessCommitteeMember.DoesNotExist:
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)


class ChangeRoleView(APIView):
    """Change a member's role (e.g. promote to head)."""
    def post(self, request, pk):
        try:
            member = MessCommitteeMember.objects.get(pk=pk, is_deleted=False)
            new_role = request.data.get('role')
            if new_role not in dict(MessCommitteeMember.role.field.choices if hasattr(MessCommitteeMember.role, 'field') else []):
                # Accept any valid role string
                pass
            member.role = new_role
            member.save()
            return Response({'detail': f'Role updated to {member.get_role_display()}.'})
        except MessCommitteeMember.DoesNotExist:
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)


class MyCommitteeStatusView(APIView):
    """Student checks own committee membership status."""
    def get(self, request):
        try:
            student = request.user.student_profile
            memberships = MessCommitteeMember.objects.filter(student=student)
            active = memberships.filter(is_deleted=False)
            return Response({
                'is_member': active.exists(),
                'memberships': MessCommitteeMemberSerializer(active, many=True).data,
            })
        except Exception:
            return Response({'is_member': False, 'memberships': []})


# ── Meetings ─────────────────────────────────────────────────────

class CommitteeMeetingListCreateView(generics.ListCreateAPIView):
    queryset = CommitteeMeeting.objects.all()
    serializer_class = CommitteeMeetingSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['committee', 'status']


class CommitteeMeetingDetailView(generics.RetrieveUpdateAPIView):
    queryset = CommitteeMeeting.objects.all()
    serializer_class = CommitteeMeetingSerializer


# ── Suggestions ──────────────────────────────────────────────────

class MessSuggestionListCreateView(generics.ListCreateAPIView):
    queryset = MessSuggestion.objects.select_related('member__student').all()
    serializer_class = MessSuggestionSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['status', 'member__committee']


class MessSuggestionDetailView(generics.RetrieveUpdateAPIView):
    queryset = MessSuggestion.objects.all()
    serializer_class = MessSuggestionSerializer
