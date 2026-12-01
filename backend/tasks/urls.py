from django.urls import path
from rest_framework.routers import DefaultRouter
from .views import TaskViewSet, ProjectTaskViewSet

router = DefaultRouter()
router.register(r'tasks', TaskViewSet, basename='task')
project_task_list = ProjectTaskViewSet.as_view({'get': 'list', 'post': 'create'})

urlpatterns = [
    path('projects/<int:project_id>/tasks/', project_task_list, name='project-tasks'),
]
urlpatterns += router.urls
