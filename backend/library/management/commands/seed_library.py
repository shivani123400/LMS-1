import datetime
from django.core.management.base import BaseCommand
from library.models import CustomUser, BookOrMovie, Membership

class Command(BaseCommand):
    help = 'Seeds initial data for the library management system'

    def handle(self, *args, **options):
        # 1. Create Users
        self.stdout.write('Seeding users...')
        if not CustomUser.objects.filter(username='adm').exists():
            CustomUser.objects.create_superuser(
                username='adm', 
                password='adm', 
                email='admin@library.com',
                is_admin=True
            )
            self.stdout.write('Created admin user: adm/adm')
        else:
            self.stdout.write('Admin user adm already exists')
            
        if not CustomUser.objects.filter(username='user').exists():
            CustomUser.objects.create_user(
                username='user', 
                password='user', 
                email='user@library.com',
                is_admin=False
            )
            self.stdout.write('Created normal user: user/user')
        else:
            self.stdout.write('Normal user user already exists')

        # 2. Seed Books and Movies
        self.stdout.write('Seeding books and movies...')
        categories = {
            'Science': {
                'prefix': 'SC',
                'books': ['Brief History of Time', 'Cosmos', 'The Selfish Gene', 'Silent Spring'],
                'movies': ['Interstellar', 'Gravity', 'The Theory of Everything', 'A Beautiful Mind'],
                'authors': ['Stephen Hawking', 'Carl Sagan', 'Richard Dawkins', 'Rachel Carson'],
                'directors': ['Christopher Nolan', 'Alfonso Cuarón', 'James Marsh', 'Ron Howard']
            },
            'Economics': {
                'prefix': 'EC',
                'books': ['The Wealth of Nations', 'Capital in the Twenty-First Century', 'Freakonomics', 'Thinking, Fast and Slow'],
                'movies': ['The Big Short', 'Inside Job', 'Margin Call', 'Wall Street'],
                'authors': ['Adam Smith', 'Thomas Piketty', 'Steven Levitt', 'Daniel Kahneman'],
                'directors': ['Adam McKay', 'Charles Ferguson', 'J.C. Chandor', 'Oliver Stone']
            },
            'Fiction': {
                'prefix': 'FC',
                'books': ['To Kill a Mockingbird', '1984', 'The Great Gatsby', 'Pride and Prejudice'],
                'movies': ['The Shawshank Redemption', 'Blade Runner', 'The Godfather', 'Sense and Sensibility'],
                'authors': ['Harper Lee', 'George Orwell', 'F. Scott Fitzgerald', 'Jane Austen'],
                'directors': ['Frank Darabont', 'Ridley Scott', 'Francis Ford Coppola', 'Ang Lee']
            },
            'Children': {
                'prefix': 'CH',
                'books': ['Harry Potter and the Sorcerer\'s Stone', 'The Hobbit', 'Charlotte\'s Web', 'Where the Wild Things Are'],
                'movies': ['Toy Story', 'Spirited Away', 'The Lion King', 'Finding Nemo'],
                'authors': ['J.K. Rowling', 'J.R.R. Tolkien', 'E.B. White', 'Maurice Sendak'],
                'directors': ['John Lasseter', 'Hayao Miyazaki', 'Roger Allers', 'Andrew Stanton']
            },
            'Personal Development': {
                'prefix': 'PD',
                'books': ['Atomic Habits', 'The 7 Habits of Highly Effective People', 'How to Win Friends and Influence People', 'Deep Work'],
                'movies': ['The Pursuit of Happyness', 'Yes Man', 'The Secret', 'Coach Carter'],
                'authors': ['James Clear', 'Stephen Covey', 'Dale Carnegie', 'Cal Newport'],
                'directors': ['Gabriele Muccino', 'Peyton Reed', 'Drew Heriot', 'Thomas Carter']
            }
        }

        # Clear existing books/movies to prevent duplicate seed issues
        BookOrMovie.objects.all().delete()

        today = datetime.date.today()
        proc_date = today - datetime.timedelta(days=100)

        for cat_name, cat_data in categories.items():
            prefix = cat_data['prefix']
            
            # Seed 4 Books
            for i in range(4):
                serial_no = f"{prefix}B{str(i+1).zfill(6)}"
                name = cat_data['books'][i]
                author = cat_data['authors'][i]
                BookOrMovie.objects.create(
                    serial_no=serial_no,
                    name=name,
                    author=author,
                    category=cat_name,
                    type='Book',
                    status='Available',
                    cost=19.99 + i * 5,
                    procurement_date=proc_date
                )
            
            # Seed 4 Movies
            for i in range(4):
                serial_no = f"{prefix}M{str(i+1).zfill(6)}"
                name = cat_data['movies'][i]
                author = cat_data['directors'][i] # Director goes to author column for movies
                BookOrMovie.objects.create(
                    serial_no=serial_no,
                    name=name,
                    author=author,
                    category=cat_name,
                    type='Movie',
                    status='Available',
                    cost=14.99 + i * 3,
                    procurement_date=proc_date
                )
        self.stdout.write(f"Created {BookOrMovie.objects.count()} books and movies.")

        # 3. Seed Memberships
        self.stdout.write('Seeding memberships...')
        Membership.objects.all().delete()
        
        m1 = Membership.objects.create(
            membership_id='MEM000001',
            first_name='John',
            last_name='Doe',
            contact_number='1234567890',
            contact_address='123 Main Street, Science City',
            aadhar_no='1111-2222-3333',
            start_date=today - datetime.timedelta(days=30),
            end_date=today + datetime.timedelta(days=150), # 6 months membership
            status='Active',
            amount_pending=0.00
        )
        self.stdout.write(f"Created active membership: {m1}")

        m2 = Membership.objects.create(
            membership_id='MEM000002',
            first_name='Jane',
            last_name='Smith',
            contact_number='9876543210',
            contact_address='456 Oak Avenue, Economy Town',
            aadhar_no='4444-5555-6666',
            start_date=today - datetime.timedelta(days=120),
            end_date=today + datetime.timedelta(days=240), # 1 year membership
            status='Active',
            amount_pending=0.00
        )
        self.stdout.write(f"Created active membership: {m2}")

        m3 = Membership.objects.create(
            membership_id='MEM000003',
            first_name='Bob',
            last_name='Johnson',
            contact_number='5551234567',
            contact_address='789 Pine Road, Fiction Village',
            aadhar_no='7777-8888-9999',
            start_date=today - datetime.timedelta(days=400),
            end_date=today - datetime.timedelta(days=35), # Expired membership
            status='Inactive',
            amount_pending=0.00
        )
        self.stdout.write(f"Created inactive/expired membership: {m3}")

        self.stdout.write(self.style.SUCCESS('Database seeding completed successfully!'))
