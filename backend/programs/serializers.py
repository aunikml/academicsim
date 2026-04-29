from rest_framework import serializers
from .models import Program, Course, BatchCategory

class CourseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = '__all__'

class BatchCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = BatchCategory
        fields = '__all__'

class ProgramSerializer(serializers.ModelSerializer):
    courses_count = serializers.IntegerField(source='courses.count', read_only=True)
    categories_count = serializers.IntegerField(source='batch_categories.count', read_only=True)

    class Meta:
        model = Program
        fields = ('id', 'short_name', 'name', 'courses_count', 'categories_count', 'created_at', 'updated_at')
        read_only_fields = ('id', 'created_at', 'updated_at')

class ProgramDetailSerializer(serializers.ModelSerializer):
    courses = CourseSerializer(many=True, read_only=True)
    batch_categories = BatchCategorySerializer(many=True, read_only=True)

    class Meta:
        model = Program
        fields = ('id', 'short_name', 'name', 'courses', 'batch_categories', 'created_at', 'updated_at')
