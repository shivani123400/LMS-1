from django.urls import path, include
from rest_framework.routers import DefaultRouter
from library.views import (
    LoginView, LogoutView, CurrentUserView,
    BookOrMovieViewSet, MembershipViewSet, BookIssueViewSet, IssueRequestViewSet,
    TransactionView, ReportView, UserManagementView
)

router = DefaultRouter()
router.register(r'books', BookOrMovieViewSet, basename='book')
router.register(r'memberships', MembershipViewSet, basename='membership')
router.register(r'issues', BookIssueViewSet, basename='issue')
router.register(r'requests', IssueRequestViewSet, basename='request')

urlpatterns = [
    path('login/', LoginView.as_view(), name='login'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('current-user/', CurrentUserView.as_view(), name='current-user'),
    path('transactions/<str:action_type>/', TransactionView.as_view(), name='transactions'),
    path('reports/<str:report_type>/', ReportView.as_view(), name='reports'),
    path('users-mgmt/', UserManagementView.as_view(), name='users-mgmt'),
    path('', include(router.urls)),
]
