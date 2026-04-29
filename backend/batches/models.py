from django.db import models
from programs.models import Program, BatchCategory, Course

class Batch(models.Model):
    SEMESTER_CHOICES = [
        ('SUMMER', 'Summer'),
        ('FALL', 'Fall'),
        ('SPRING', 'Spring'),
    ]

    program = models.ForeignKey(Program, on_delete=models.CASCADE, related_name='batches')
    semester = models.CharField(max_length=10, choices=SEMESTER_CHOICES)
    year = models.IntegerField()
    category = models.ForeignKey(BatchCategory, on_delete=models.CASCADE)
    label = models.CharField(max_length=100)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.program.short_name} - {self.semester} {self.year} ({self.label})"

class Student(models.Model):
    DEGREE_CHOICES = [
        ('M.Ed', 'M.Ed'),
        ('MSc', 'MSc'),
        ('PGD', 'PGD'),
    ]
    STATUS_CHOICES = [
        ('ACTIVE', 'Active'),
        ('INACTIVE', 'Inactive'),
        ('DROPPED_OUT', 'Dropped Out'),
        ('THESIS', 'Thesis'),
        ('GRADUATED', 'Graduated'),
    ]

    batch = models.ForeignKey(Batch, on_delete=models.CASCADE, related_name='students')
    student_id = models.CharField(max_length=50, unique=True)
    first_name = models.CharField(max_length=100)
    last_name = models.CharField(max_length=100)
    email = models.EmailField()
    contact_number = models.CharField(max_length=20)
    degree = models.CharField(max_length=10, choices=DEGREE_CHOICES, default='MSc')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='ACTIVE')

    def __str__(self):
        return f"{self.student_id} - {self.first_name} {self.last_name}"

class StudentCourse(models.Model):
    student = models.ForeignKey(Student, on_delete=models.CASCADE, related_name='courses')
    course = models.ForeignKey(Course, on_delete=models.CASCADE)
    is_completed = models.BooleanField(default=False)

    class Meta:
        unique_together = ('student', 'course')
