from rest_framework import serializers

from .models import Task


class TaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = Task
        fields = [
            "id",
            "project",
            "title",
            "description",
            "status",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class ProjectTaskSerializer(TaskSerializer):
    class Meta(TaskSerializer.Meta):
        read_only_fields = ["id", "project", "created_at", "updated_at"]
