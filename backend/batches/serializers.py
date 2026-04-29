from rest_framework import serializers
from .models import Batch, Student, StudentCourse
from programs.serializers import ProgramSerializer, BatchCategorySerializer, CourseSerializer

class BatchSerializer(serializers.ModelSerializer):
    program_name = serializers.CharField(source='program.name', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    students_count = serializers.IntegerField(source='students.count', read_only=True)

    class Meta:
        model = Batch
        fields = '__all__'

class StudentCourseSerializer(serializers.ModelSerializer):
    course_name = serializers.CharField(source='course.name', read_only=True)
    course_code = serializers.CharField(source='course.code', read_only=True)

    class Meta:
        model = StudentCourse
        fields = ('id', 'course', 'course_name', 'course_code', 'is_completed')

class StudentSerializer(serializers.ModelSerializer):
    courses = StudentCourseSerializer(many=True, read_only=True)
    
    class Meta:
        model = Student
        fields = '__all__'

class StudentListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Student
        fields = ('id', 'student_id', 'first_name', 'last_name', 'email', 'contact_number', 'degree', 'status')
