from django.db import models
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    ADMIN = 'ADMIN'
    PROGRAM_MANAGER = 'PROGRAM_MANAGER'
    VIEW = 'VIEW'
    THESIS_COORDINATOR = 'THESIS_COORDINATOR'

    ROLE_CHOICES = [
        (ADMIN, 'Admin'),
        (PROGRAM_MANAGER, 'Program Information Manager'),
        (VIEW, 'View'),
        (THESIS_COORDINATOR, 'Thesis Coordinator'),
    ]

    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default=VIEW,
    )
    must_change_password = models.BooleanField(default=True)
    initial_password_changed = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.email} ({self.role})"
