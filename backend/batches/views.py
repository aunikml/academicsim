import csv
import io
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Batch, Student, StudentCourse
from .serializers import BatchSerializer, StudentSerializer, StudentListSerializer, StudentCourseSerializer
from programs.models import Course
from users.models import User

class IsManagerOrAdminOrReadOnly(permissions.BasePermission):
    def has_permission(self, request, view):
        if not request.user.is_authenticated:
            return False
        if request.user.role in [User.ADMIN, User.PROGRAM_MANAGER]:
            return True
        return request.method in permissions.SAFE_METHODS

class BatchViewSet(viewsets.ModelViewSet):
    queryset = Batch.objects.all()
    serializer_class = BatchSerializer
    permission_classes = [IsManagerOrAdminOrReadOnly]

    @action(detail=True, methods=['post'], url_path='upload-students')
    def upload_students(self, request, pk=None):
        batch = self.get_object()
        file = request.FILES.get('file')
        if not file:
            return Response({'error': 'No file provided'}, status=status.HTTP_400_BAD_REQUEST)

        decoded_file = file.read().decode('utf-8')
        io_string = io.StringIO(decoded_file)
        reader = csv.DictReader(io_string)
        
        # Expected headers: Student ID, First Name, Last Name, Email, Contact Number
        students_created = 0
        errors = []
        
        courses = Course.objects.filter(program=batch.program)

        for row in reader:
            try:
                student, created = Student.objects.update_or_create(
                    student_id=row['Student ID'],
                    defaults={
                        'batch': batch,
                        'first_name': row['First Name'],
                        'last_name': row['Last Name'],
                        'email': row['Email'],
                        'contact_number': row['Contact Number'],
                    }
                )
                if created:
                    students_created += 1
                    # Assign program courses to student
                    for course in courses:
                        StudentCourse.objects.get_or_create(student=student, course=course)
            except Exception as e:
                errors.append(f"Error in row {row.get('Student ID')}: {str(e)}")

        return Response({
            'message': f'Successfully processed students. {students_created} new students created.',
            'errors': errors
        })

    @action(detail=True, methods=['post'], url_path='toggle-graduate')
    def toggle_graduate(self, request, pk=None):
        batch = self.get_object()
        students = Student.objects.filter(batch=batch)
        
        # Update students to GRADUATED
        students.update(status='GRADUATED')
        
        # Update all courses for these students to completed
        StudentCourse.objects.filter(student__in=students).update(is_completed=True)
        
        return Response({'message': f'Successfully graduated {students.count()} students.'})

    @action(detail=True, methods=['get'])
    def students(self, request, pk=None):
        batch = self.get_object()
        students = Student.objects.filter(batch=batch)
        serializer = StudentListSerializer(students, many=True)
        return Response(serializer.data)

from rest_framework import filters

class StudentViewSet(viewsets.ModelViewSet):
    queryset = Student.objects.all()
    serializer_class = StudentSerializer
    permission_classes = [IsManagerOrAdminOrReadOnly]
    filter_backends = [filters.SearchFilter]
    search_fields = ['student_id', 'first_name', 'last_name', 'email']

from django.db.models import Count, Q, Avg
from programs.models import Program

class DashboardStatsView(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def list(self, request):
        total_students = Student.objects.count()
        total_programs = Program.objects.count()
        active_batches = Batch.objects.count() # Could add more specific 'active' logic later
        graduated_students = Student.objects.filter(status='GRADUATED').count()
        thesis_students = Student.objects.filter(status='THESIS').count()
        dropped_out_students = Student.objects.filter(status='DROPPED_OUT').count()
        
        # Course completion rate
        total_sc = StudentCourse.objects.count()
        completed_sc = StudentCourse.objects.filter(is_completed=True).count()
        completion_rate = (completed_sc / total_sc * 100) if total_sc > 0 else 0

        # Program-wise stats
        program_stats = []
        for program in Program.objects.all():
            p_students = Student.objects.filter(batch__program=program)
            p_total = p_students.count()
            p_graduated = p_students.filter(status='GRADUATED').count()
            p_thesis = p_students.filter(status='THESIS').count()
            p_dropped = p_students.filter(status='DROPPED_OUT').count()
            
            program_stats.append({
                'id': program.id,
                'name': program.name,
                'short_name': program.short_name,
                'total_students': p_total,
                'graduated': p_graduated,
                'thesis_count': p_thesis,
                'dropped_out_count': p_dropped,
                'active_batches': Batch.objects.filter(program=program).count()
            })

        return Response({
            'global': {
                'total_students': total_students,
                'total_programs': total_programs,
                'active_batches': active_batches,
                'graduated_students': graduated_students,
                'thesis_students': thesis_students,
                'dropped_out_students': dropped_out_students,
                'completion_rate': round(completion_rate, 1)
            },
            'programs': program_stats
        })

class StudentCourseViewSet(viewsets.ViewSet):
    permission_classes = [IsManagerOrAdminOrReadOnly]

    @action(detail=True, methods=['post'])
    def toggle_completion(self, request, pk=None):
        try:
            student_course = StudentCourse.objects.get(pk=pk)
            student_course.is_completed = not student_course.is_completed
            student_course.save()
            return Response({'is_completed': student_course.is_completed})
        except StudentCourse.DoesNotExist:
            return Response({'error': 'Not found'}, status=404)
