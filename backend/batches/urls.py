from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import BatchViewSet, StudentViewSet, StudentCourseViewSet, DashboardStatsView

router = DefaultRouter()
router.register(r'batches', BatchViewSet)
router.register(r'students', StudentViewSet)
router.register(r'student-courses', StudentCourseViewSet, basename='student-course')
router.register(r'dashboard-stats', DashboardStatsView, basename='dashboard-stats')

urlpatterns = [
    path('', include(router.urls)),
]
