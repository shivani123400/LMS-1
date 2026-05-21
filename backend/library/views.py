import datetime
from django.shortcuts import get_object_or_404
from django.contrib.auth import authenticate, login, logout
from django.db.models import Q
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import ensure_csrf_cookie, csrf_exempt
from rest_framework import viewsets, status, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.decorators import action

from library.models import CustomUser, BookOrMovie, Membership, BookIssue, IssueRequest
from library.serializers import (
    CustomUserSerializer,
    BookOrMovieSerializer,
    MembershipSerializer,
    BookIssueSerializer,
    IssueRequestSerializer
)

class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')
        user = authenticate(request, username=username, password=password)
        if user is not None:
            login(request, user)
            return Response({
                'success': True,
                'user': {
                    'username': user.username,
                    'is_admin': user.is_admin
                }
            })
        return Response({
            'success': False,
            'message': 'Invalid Username or Password'
        }, status=status.HTTP_400_BAD_REQUEST)

class LogoutView(APIView):
    def post(self, request):
        logout(request)
        return Response({'success': True})

class CurrentUserView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        if request.user.is_authenticated:
            return Response({
                'is_authenticated': True,
                'user': {
                    'username': request.user.username,
                    'is_admin': request.user.is_admin
                }
            })
        return Response({'is_authenticated': False})

class BookOrMovieViewSet(viewsets.ModelViewSet):
    queryset = BookOrMovie.objects.all().order_by('serial_no')
    serializer_class = BookOrMovieSerializer

    def get_queryset(self):
        queryset = BookOrMovie.objects.all()
        name = self.request.query_params.get('name')
        author = self.request.query_params.get('author')
        category = self.request.query_params.get('category')
        type_param = self.request.query_params.get('type')
        status_param = self.request.query_params.get('status')

        if name:
            queryset = queryset.filter(name__icontains=name)
        if author:
            queryset = queryset.filter(author__icontains=author)
        if category:
            queryset = queryset.filter(category=category)
        if type_param:
            queryset = queryset.filter(type=type_param)
        if status_param:
            queryset = queryset.filter(status=status_param)
            
        return queryset

class MembershipViewSet(viewsets.ModelViewSet):
    queryset = Membership.objects.all()
    serializer_class = MembershipSerializer

class BookIssueViewSet(viewsets.ModelViewSet):
    queryset = BookIssue.objects.all()
    serializer_class = BookIssueSerializer

class IssueRequestViewSet(viewsets.ModelViewSet):
    queryset = IssueRequest.objects.all()
    serializer_class = IssueRequestSerializer

# Custom transactions view
class TransactionView(APIView):
    def post(self, request, action_type=None):
        if action_type == 'search-availability':
            name = request.data.get('name', '').strip()
            author = request.data.get('author', '').strip()
            
            # Validation: One of the text box or drop down to be filled in before submitting the form.
            if not name and not author:
                return Response({
                    'error': 'Please enter either a Book Name or Author to search.'
                }, status=status.HTTP_400_BAD_REQUEST)
                
            queryset = BookOrMovie.objects.all()
            if name:
                queryset = queryset.filter(name__icontains=name)
            if author:
                queryset = queryset.filter(author__icontains=author)
                
            serializer = BookOrMovieSerializer(queryset, many=True)
            return Response(serializer.data)
            
        elif action_type == 'issue':
            membership_id = request.data.get('membership_id')
            serial_no = request.data.get('serial_no')
            remarks = request.data.get('remarks', '')
            
            # Dates
            issue_date_str = request.data.get('issue_date')
            return_date_str = request.data.get('return_date')
            
            if not membership_id or not serial_no or not issue_date_str or not return_date_str:
                return Response({'error': 'All fields (Membership, Book, Issue Date, Return Date) are required.'}, status=status.HTTP_400_BAD_REQUEST)
                
            membership = get_object_or_404(Membership, membership_id=membership_id)
            book = get_object_or_404(BookOrMovie, serial_no=serial_no)
            
            # Validations:
            if membership.status == 'Inactive':
                return Response({'error': 'Membership is inactive and cannot borrow books.'}, status=status.HTTP_400_BAD_REQUEST)
                
            if book.status != 'Available':
                return Response({'error': 'This item is already checked out.'}, status=status.HTTP_400_BAD_REQUEST)
                
            try:
                issue_date = datetime.datetime.strptime(issue_date_str, '%Y-%m-%d').date()
                return_date = datetime.datetime.strptime(return_date_str, '%Y-%m-%d').date()
            except ValueError:
                return Response({'error': 'Invalid date format. Use YYYY-MM-DD.'}, status=status.HTTP_400_BAD_REQUEST)
                
            # Issue Date - cannot be lesser than today.
            today = datetime.date.today()
            if issue_date < today:
                return Response({'error': 'Issue Date cannot be earlier than today.'}, status=status.HTTP_400_BAD_REQUEST)
                
            # Return Date - max 15 days from issue date.
            max_return_date = issue_date + datetime.timedelta(days=15)
            if return_date > max_return_date:
                return Response({'error': 'Return Date cannot exceed 15 days from the Issue Date.'}, status=status.HTTP_400_BAD_REQUEST)
            if return_date < issue_date:
                return Response({'error': 'Return Date cannot be earlier than the Issue Date.'}, status=status.HTTP_400_BAD_REQUEST)
                
            # Save Issue
            issue = BookIssue.objects.create(
                book=book,
                membership=membership,
                issue_date=issue_date,
                return_date=return_date,
                remarks=remarks
            )
            
            # Update book status
            book.status = 'Issued'
            book.save()
            
            return Response({
                'success': True,
                'message': 'Book issued successfully.',
                'issue_id': issue.id
            })
            
        elif action_type == 'calculate-fine':
            serial_no = request.data.get('serial_no')
            actual_return_date_str = request.data.get('actual_return_date')
            
            if not serial_no or not actual_return_date_str:
                return Response({'error': 'Serial No and Actual Return Date are required.'}, status=status.HTTP_400_BAD_REQUEST)
                
            issue = BookIssue.objects.filter(book__serial_no=serial_no, actual_return_date__isnull=True).first()
            if not issue:
                return Response({'error': 'No active checkout record found for this book.'}, status=status.HTTP_400_BAD_REQUEST)
                
            try:
                actual_return = datetime.datetime.strptime(actual_return_date_str, '%Y-%m-%d').date()
            except ValueError:
                return Response({'error': 'Invalid date format. Use YYYY-MM-DD.'}, status=status.HTTP_400_BAD_REQUEST)
                
            fine = 0.00
            overdue_days = 0
            if actual_return > issue.return_date:
                overdue_days = (actual_return - issue.return_date).days
                # Custom calculation context: e.g. Rs 10 per day
                fine = overdue_days * 10.00
                
            return Response({
                'fine_calculated': fine,
                'overdue_days': overdue_days,
                'expected_return': issue.return_date,
                'issue_date': issue.issue_date,
                'book_name': issue.book.name,
                'author': issue.book.author,
                'membership_id': issue.membership.membership_id
            })
            
        elif action_type == 'return':
            serial_no = request.data.get('serial_no')
            actual_return_date_str = request.data.get('actual_return_date')
            fine_paid = request.data.get('fine_paid', False)
            remarks = request.data.get('remarks', '')
            
            if not serial_no or not actual_return_date_str:
                return Response({'error': 'Serial No and Actual Return Date are required.'}, status=status.HTTP_400_BAD_REQUEST)
                
            issue = BookIssue.objects.filter(book__serial_no=serial_no, actual_return_date__isnull=True).first()
            if not issue:
                return Response({'error': 'No active checkout record found for this book.'}, status=status.HTTP_400_BAD_REQUEST)
                
            try:
                actual_return = datetime.datetime.strptime(actual_return_date_str, '%Y-%m-%d').date()
            except ValueError:
                return Response({'error': 'Invalid date format. Use YYYY-MM-DD.'}, status=status.HTTP_400_BAD_REQUEST)
                
            # Re-calculate fine to ensure backend consistency
            fine = 0.00
            if actual_return > issue.return_date:
                overdue_days = (actual_return - issue.return_date).days
                fine = overdue_days * 10.00
                
            # If calculated fine is positive, fine_paid must be Checked.
            if fine > 0 and not fine_paid:
                return Response({
                    'error': f'Fine of Rs. {fine:.2f} must be paid (confirm checkbox) to complete return.'
                }, status=status.HTTP_400_BAD_REQUEST)
                
            # Complete transaction
            issue.actual_return_date = actual_return
            issue.fine_calculated = fine
            issue.fine_paid = fine_paid if fine > 0 else False
            if remarks:
                issue.remarks = remarks
            issue.save()
            
            # Re-available book
            book = issue.book
            book.status = 'Available'
            book.save()
            
            return Response({
                'success': True,
                'message': 'Book returned successfully.'
            })
            
        return Response({'error': 'Invalid transaction action.'}, status=status.HTTP_400_BAD_REQUEST)

class ReportView(APIView):
    def get(self, request, report_type=None):
        if report_type == 'master-books':
            books = BookOrMovie.objects.filter(type='Book')
            serializer = BookOrMovieSerializer(books, many=True)
            return Response(serializer.data)
            
        elif report_type == 'master-movies':
            movies = BookOrMovie.objects.filter(type='Movie')
            serializer = BookOrMovieSerializer(movies, many=True)
            return Response(serializer.data)
            
        elif report_type == 'master-memberships':
            memberships = Membership.objects.all()
            serializer = MembershipSerializer(memberships, many=True)
            return Response(serializer.data)
            
        elif report_type == 'active-issues':
            # Issues currently checked out (actual_return_date is null)
            issues = BookIssue.objects.filter(actual_return_date__isnull=True)
            serializer = BookIssueSerializer(issues, many=True)
            return Response(serializer.data)
            
        elif report_type == 'overdue-returns':
            # Active issues where today's date > return_date
            today = datetime.date.today()
            overdues = BookIssue.objects.filter(actual_return_date__isnull=True, return_date__lt=today)
            # Add dynamic fine details
            data = []
            for issue in overdues:
                overdue_days = (today - issue.return_date).days
                fine = overdue_days * 10.00
                data.append({
                    'id': issue.id,
                    'serial_no': issue.book.serial_no,
                    'name': issue.book.name,
                    'membership_id': issue.membership.membership_id,
                    'issue_date': issue.issue_date,
                    'return_date': issue.return_date,
                    'overdue_days': overdue_days,
                    'fine_calculated': fine
                })
            return Response(data)
            
        elif report_type == 'issue-requests':
            requests = IssueRequest.objects.all().order_by('-requested_date')
            serializer = IssueRequestSerializer(requests, many=True)
            return Response(serializer.data)
            
        return Response({'error': 'Invalid report type.'}, status=status.HTTP_400_BAD_REQUEST)

class UserManagementView(APIView):
    # Endpoint to allow adding/updating CustomUser login credentials
    def get(self, request):
        users = CustomUser.objects.all()
        serializer = CustomUserSerializer(users, many=True)
        return Response(serializer.data)

    def post(self, request):
        # Create a new login user
        option = request.data.get('option', 'new') # 'new' or 'existing'
        username = request.data.get('username')
        name = request.data.get('name') # Name of user
        is_admin_check = request.data.get('is_admin', False)
        is_active_check = request.data.get('is_active', True)
        
        if not username:
            return Response({'error': 'Username is required.'}, status=status.HTTP_400_BAD_REQUEST)
            
        if option == 'new':
            if CustomUser.objects.filter(username=username).exists():
                return Response({'error': 'Username already exists.'}, status=status.HTTP_400_BAD_REQUEST)
                
            # Default password same as username for setup simplicity
            user = CustomUser.objects.create_user(
                username=username,
                first_name=name,
                password=username,
                is_admin=is_admin_check,
                is_active=is_active_check
            )
            return Response({
                'success': True,
                'message': f'Created user {username} with default password "{username}".'
            })
        else:
            # Update existing user
            user = get_object_or_404(CustomUser, username=username)
            user.first_name = name
            user.is_admin = is_admin_check
            user.is_active = is_active_check
            user.save()
            return Response({
                'success': True,
                'message': f'Updated user {username} successfully.'
            })
