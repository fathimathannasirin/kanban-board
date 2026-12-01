from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import viewsets
from rest_framework.exceptions import ValidationError

from .models import Task
from .serializers import ProjectTaskSerializer, TaskSerializer
from projects.models import Project

class TaskViewSet(viewsets.ModelViewSet):
    serializer_class = TaskSerializer
    queryset = Task.objects.select_related("project").all()

    def get_queryset(self):
        queryset = Task.objects.select_related("project").all()
        project_id = self.request.query_params.get("project_id")
        if project_id:
            queryset = queryset.filter(project_id=project_id)
        status = self.request.query_params.get("status")
        if status:
            valid_statuses = ['todo', 'in_progress', 'done']
            if status not in valid_statuses:
                raise ValidationError({
                    "error": {
                        'code': 'invalid_status',
                        'message': 'Invalid status. Valid statuses are: todo, in_progress, done',
                    }
                    })
            queryset = queryset.filter(status=status)
        search = self.request.query_params.get("search")

        if search:
            queryset = queryset.filter(Q(title__icontains=search) | Q(description__icontains=search))
        return queryset
class ProjectTaskViewSet(viewsets.ModelViewSet):
    serializer_class = ProjectTaskSerializer

    def get_queryset(self):
        project_id = self.kwargs.get("project_id")
        return Task.objects.filter(project_id=project_id).select_related("project")

    def perform_create(self, serializer):
        project = get_object_or_404(Project, id=self.kwargs.get("project_id"))
        serializer.save(project=project)
