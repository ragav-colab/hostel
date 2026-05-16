"""
Seed script — creates demo users, students, rooms, blocks, notices.
Run: python manage.py shell < seed.py
"""
import os, django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'elango_hostel.settings')
django.setup()

from apps.accounts.models import User
from apps.students.models import Student
from apps.rooms.models import Block, Room, RoomAllocation
from apps.notices.models import Notice
from apps.fees.models import HostelFee
from apps.complaints.models import Complaint
import datetime

print("🌱 Seeding Elango Hostel database...")

# ── Users ──
warden, _ = User.objects.get_or_create(username='warden', defaults={
    'email': 'warden@elango.edu', 'role': 'warden',
    'first_name': 'Dr. Rajesh', 'last_name': 'Kumar',
})
warden.set_password('warden123'); warden.save()

supervisor, _ = User.objects.get_or_create(username='supervisor', defaults={
    'email': 'supervisor@elango.edu', 'role': 'supervisor',
    'first_name': 'Mr. Suresh', 'last_name': 'Babu',
})
supervisor.set_password('super123'); supervisor.save()

student_user, _ = User.objects.get_or_create(username='student001', defaults={
    'email': 'student001@bu.edu', 'role': 'student',
    'first_name': 'Arjun', 'last_name': 'Ravi',
})
student_user.set_password('student123'); student_user.save()

# ── Blocks ──
block_a, _ = Block.objects.get_or_create(name='Block A', defaults={'total_floors': 3})
block_b, _ = Block.objects.get_or_create(name='Block B', defaults={'total_floors': 3})
block_c, _ = Block.objects.get_or_create(name='Block C', defaults={'total_floors': 2})

# ── Rooms ──
rooms_data = [
    (block_a, 'A101', 1, 'double', 2),
    (block_a, 'A102', 1, 'double', 2),
    (block_a, 'A201', 2, 'triple', 3),
    (block_b, 'B101', 1, 'double', 2),
    (block_b, 'B102', 1, 'single', 1),
    (block_c, 'C101', 1, 'dormitory', 6),
]
created_rooms = []
for block, num, floor, rtype, cap in rooms_data:
    room, _ = Room.objects.get_or_create(block=block, room_number=num, defaults={
        'floor': floor, 'room_type': rtype, 'capacity': cap
    })
    created_rooms.append(room)

# ── Students ──
depts = ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Mathematics']
students = []
for i in range(1, 11):
    s, created = Student.objects.get_or_create(
        roll_number=f'BU2022{i:04d}',
        defaults={
            'name': ['Arjun Ravi','Karthik S','Muthu P','Rajkumar V','Senthil K',
                     'Dinesh R','Vignesh M','Praveen A','Suresh B','Harish T'][i-1],
            'email': f'student{i:03d}@bu.edu',
            'phone': f'98765{i:05d}',
            'department': depts[(i-1) % len(depts)],
            'year': ((i-1) % 4) + 1,
            'address': 'Coimbatore, Tamil Nadu',
            'parent_name': f'Parent of Student {i}',
            'parent_phone': f'77654{i:05d}',
            'gender': 'M',
        }
    )
    if i == 1 and not s.user:
        s.user = student_user
        s.save()
    students.append(s)

# ── Room Allocations ──
for idx, student in enumerate(students[:6]):
    room = created_rooms[idx % len(created_rooms)]
    RoomAllocation.objects.get_or_create(student=student, defaults={
        'room': room, 'bed_number': f'B{(idx % 3) + 1}', 'is_active': True
    })

# ── Hostel Fees ──
for student in students[:5]:
    HostelFee.objects.get_or_create(
        student=student, academic_year='2025-26', semester=1,
        defaults={
            'amount': 18000,
            'due_date': datetime.date(2025, 12, 31),
            'status': 'pending' if student.id % 2 == 0 else 'paid',
            'amount_paid': 18000 if student.id % 2 != 0 else 0,
        }
    )

# ── Notices ──
notices = [
    ('Fee Payment Reminder', 'Last date to pay hostel fee is 15th May 2026. Avoid late fine.', 'fee', 'all'),
    ('Water Supply Maintenance', 'Water supply will be off on 10th May 8AM–10AM for maintenance.', 'emergency', 'all'),
    ('Mess Menu Updated', 'New mess menu effective from June 2026. Check the menu section.', 'mess', 'all'),
    ('Leave Rules Reminder', 'Students must apply leave 24 hours in advance through the portal.', 'general', 'all'),
    ('Internet Maintenance', 'Wi-Fi maintenance on Block A on 12th May 6PM–8PM.', 'general', 'block_a'),
]
for title, content, ntype, target in notices:
    Notice.objects.get_or_create(title=title, defaults={
        'content': content, 'notice_type': ntype, 'target': target,
        'posted_by': 'Supervisor'
    })

# ── Sample Complaints ──
cats = ['water', 'electricity', 'food', 'internet', 'cleaning']
for i, student in enumerate(students[:5]):
    Complaint.objects.get_or_create(
        student=student,
        subject=f'Issue with {cats[i]} in room',
        defaults={
            'category': cats[i],
            'description': f'There is a problem with {cats[i]} in my room. Please fix it urgently.',
            'status': ['pending', 'in_progress', 'solved', 'pending', 'in_progress'][i],
        }
    )

print("✅ Seed complete!")
print()
print("Demo Login Credentials:")
print("  Warden     → username: warden      | password: warden123")
print("  Supervisor → username: supervisor  | password: super123")
print("  Student    → username: student001  | password: student123")

# ── Employees ──
from apps.employees.models import Employee, EmployeeAttendance
import datetime

emp_data = [
    ('Murugan K',  '9900001111', 'cooking',      'morning',   12000),
    ('Selvam R',   '9900002222', 'mess_worker',  'morning',   10000),
    ('Kavitha D',  '9900003333', 'housekeeping', 'afternoon', 10000),
    ('Rajan M',    '9900004444', 'security',     'night',     13000),
    ('Priya S',    '9900005555', 'bathroom',     'morning',    9000),
    ('Anbu T',     '9900006666', 'maintenance',  'full',      14000),
]
for name, phone, role, shift, salary in emp_data:
    Employee.objects.get_or_create(phone=phone, defaults={
        'name': name, 'role': role, 'shift': shift, 'salary': salary, 'status': 'active'
    })
print("✅ Employees seeded")

# ── Inventory ──
from apps.inventory.models import Supplier, InventoryItem, StockTransaction

sup1, _ = Supplier.objects.get_or_create(name='Sri Murugan Traders',   defaults={'phone':'9876501234'})
sup2, _ = Supplier.objects.get_or_create(name='Coimbatore Fresh Vegs', defaults={'phone':'9876502345'})

inv_data = [
    ('Rice (Raw)',        'rice',       'kg',       120, 50,  45,  sup1),
    ('Toor Dal',         'groceries',  'kg',        18, 20,  110, sup1),
    ('Sunflower Oil',    'oil',        'litre',     35, 10,  130, sup1),
    ('Milk',             'milk',       'litre',      8, 10,   55, sup1),
    ('Potatoes',         'vegetables', 'kg',        25, 15,   30, sup2),
    ('Onions',           'vegetables', 'kg',        40, 20,   25, sup2),
    ('Tomatoes',         'vegetables', 'kg',        10, 10,   40, sup2),
    ('Gas Cylinder',     'gas',        'cylinder',   4,  2,  950, None),
    ('Detergent Powder', 'cleaning',   'kg',         6,  5,   90, None),
    ('Water Cans (20L)', 'water',      'can',       12, 10,   50, None),
]
for name, cat, unit, stock, min_stock, price, supplier in inv_data:
    item, created = InventoryItem.objects.get_or_create(name=name, defaults={
        'category': cat, 'unit': unit, 'minimum_stock': min_stock,
        'price_per_unit': price, 'supplier': supplier,
    })
    if created:
        item.current_stock = stock
        item.save(update_fields=['current_stock'])
print("✅ Inventory seeded")

# ── Mess Committee ──
from apps.mess_committee.models import MessCommittee, MessCommitteeMember

committee, _ = MessCommittee.objects.get_or_create(
    academic_year='2025-26', defaults={'name': 'Mess Committee', 'is_active': True}
)
for student, role in [(students[0],'head'),(students[2],'secretary'),(students[4],'member')]:
    MessCommitteeMember.objects.get_or_create(committee=committee, student=student, defaults={'role': role})
print("✅ Mess Committee seeded")

# ── Warden Status ──
from apps.attendance.models import WardenStatus
WardenStatus.objects.get_or_create(warden=warden, defaults={'status':'available','message':'Office hours: 9AM–5PM'})
print("✅ Warden status seeded")

print()
print("=" * 50)
print("✅ ALL DONE! Full seed complete.")
print("=" * 50)
