from rest_framework import serializers
from library.models import CustomUser, BookOrMovie, Membership, BookIssue, IssueRequest

class CustomUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomUser
        fields = ['id', 'username', 'email', 'is_admin', 'is_staff']

class BookOrMovieSerializer(serializers.ModelSerializer):
    class Meta:
        model = BookOrMovie
        fields = '__all__'

class MembershipSerializer(serializers.ModelSerializer):
    class Meta:
        model = Membership
        fields = '__all__'

class BookIssueSerializer(serializers.ModelSerializer):
    book_details = BookOrMovieSerializer(source='book', read_only=True)
    membership_details = MembershipSerializer(source='membership', read_only=True)

    class Meta:
        model = BookIssue
        fields = '__all__'

class IssueRequestSerializer(serializers.ModelSerializer):
    book_details = BookOrMovieSerializer(source='book', read_only=True)
    membership_details = MembershipSerializer(source='membership', read_only=True)

    class Meta:
        model = IssueRequest
        fields = '__all__'
