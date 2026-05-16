from django.urls import path
from .views import (MessCommitteeListCreateView, MessCommitteeDetailView,
                    CommitteeMemberListCreateView, CommitteeMemberDetailView,
                    RemoveMemberView, ReviveMemberView, ChangeRoleView,
                    MyCommitteeStatusView,
                    CommitteeMeetingListCreateView, CommitteeMeetingDetailView,
                    MessSuggestionListCreateView, MessSuggestionDetailView)

urlpatterns = [
    path('', MessCommitteeListCreateView.as_view()),
    path('<int:pk>/', MessCommitteeDetailView.as_view()),

    path('members/', CommitteeMemberListCreateView.as_view()),
    path('members/<int:pk>/', CommitteeMemberDetailView.as_view()),
    path('members/<int:pk>/remove/', RemoveMemberView.as_view()),
    path('members/<int:pk>/revive/', ReviveMemberView.as_view()),
    path('members/<int:pk>/change-role/', ChangeRoleView.as_view()),
    path('members/my-status/', MyCommitteeStatusView.as_view()),

    path('meetings/', CommitteeMeetingListCreateView.as_view()),
    path('meetings/<int:pk>/', CommitteeMeetingDetailView.as_view()),

    path('suggestions/', MessSuggestionListCreateView.as_view()),
    path('suggestions/<int:pk>/', MessSuggestionDetailView.as_view()),
]
