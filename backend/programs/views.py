from rest_framework import viewsets, permissions
from .models import Program, Course, BatchCategory
from .serializers import ProgramSerializer, ProgramDetailSerializer, CourseSerializer, BatchCategorySerializer
from users.models import User

class IsProgramManagerOrAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user.is_authenticated and request.user.role in [User.ADMIN, User.PROGRAM_MANAGER]

class ProgramViewSet(viewsets.ModelViewSet):
    queryset = Program.objects.all()
    permission_classes = [IsProgramManagerOrAdmin]

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return ProgramDetailSerializer
        return ProgramSerializer

class CourseViewSet(viewsets.ModelViewSet):
    queryset = Course.objects.all()
    serializer_class = CourseSerializer
    permission_classes = [IsProgramManagerOrAdmin]

    def get_queryset(self):
        program_id = self.request.query_params.get('program')
        if program_id:
            return self.queryset.filter(program_id=program_id)
        return self.queryset

class BatchCategoryViewSet(viewsets.ModelViewSet):
    queryset = BatchCategory.objects.all()
    serializer_class = BatchCategorySerializer
    permission_classes = [IsProgramManagerOrAdmin]

    def get_queryset(self):
        program_id = self.request.query_params.get('program')
        if program_id:
            return self.queryset.filter(program_id=program_id)
        return self.queryset
