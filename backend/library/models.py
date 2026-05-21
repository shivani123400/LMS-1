from django.db import models
from django.contrib.auth.models import AbstractUser

class CustomUser(AbstractUser):
    is_admin = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.username} ({'Admin' if self.is_admin else 'User'})"

class BookOrMovie(models.Model):
    CATEGORY_CHOICES = [
        ('Science', 'Science'),
        ('Economics', 'Economics'),
        ('Fiction', 'Fiction'),
        ('Children', 'Children'),
        ('Personal Development', 'Personal Development'),
    ]
    
    TYPE_CHOICES = [
        ('Book', 'Book'),
        ('Movie', 'Movie'),
    ]
    
    STATUS_CHOICES = [
        ('Available', 'Available'),
        ('Issued', 'Issued'),
    ]

    serial_no = models.CharField(max_length=20, primary_key=True)
    name = models.CharField(max_length=255)
    author = models.CharField(max_length=255)
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES)
    type = models.CharField(max_length=10, choices=TYPE_CHOICES, default='Book')
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='Available')
    cost = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    procurement_date = models.DateField()

    def __str__(self):
        return f"{self.serial_no} - {self.name} ({self.type})"

class Membership(models.Model):
    STATUS_CHOICES = [
        ('Active', 'Active'),
        ('Inactive', 'Inactive'),
    ]

    membership_id = models.CharField(max_length=20, primary_key=True)
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    contact_number = models.CharField(max_length=20)
    contact_address = models.TextField()
    aadhar_no = models.CharField(max_length=20)
    start_date = models.DateField()
    end_date = models.DateField()
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='Active')
    amount_pending = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)

    def __str__(self):
        return f"{self.membership_id} - {self.first_name} {self.last_name}"

class BookIssue(models.Model):
    book = models.ForeignKey(BookOrMovie, on_delete=models.CASCADE, related_name='issues')
    membership = models.ForeignKey(Membership, on_delete=models.CASCADE, related_name='issues')
    issue_date = models.DateField()
    return_date = models.DateField()
    actual_return_date = models.DateField(null=True, blank=True)
    fine_calculated = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    fine_paid = models.BooleanField(default=False)
    remarks = models.TextField(null=True, blank=True)

    def __str__(self):
        return f"Issue of {self.book.name} to {self.membership.membership_id}"

class IssueRequest(models.Model):
    STATUS_CHOICES = [
        ('Pending', 'Pending'),
        ('Fulfilled', 'Fulfilled'),
        ('Cancelled', 'Cancelled'),
    ]

    book = models.ForeignKey(BookOrMovie, on_delete=models.CASCADE, related_name='requests')
    membership = models.ForeignKey(Membership, on_delete=models.CASCADE, related_name='requests')
    requested_date = models.DateField(auto_now_add=True)
    fulfilled_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='Pending')

    def __str__(self):
        return f"Request for {self.book.name} by {self.membership.membership_id} ({self.status})"
