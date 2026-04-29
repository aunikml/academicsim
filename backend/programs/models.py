from django.db import models

class Program(models.Model):
    short_name = models.CharField(max_length=50, unique=True)
    name = models.CharField(max_length=255)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.short_name} - {self.name}"

class Course(models.Model):
    program = models.ForeignKey(Program, on_delete=models.CASCADE, related_name='courses')
    code = models.CharField(max_length=20)
    name = models.CharField(max_length=255)

    class Meta:
        unique_together = ('program', 'code')

    def __str__(self):
        return f"{self.code}: {self.name}"

class BatchCategory(models.Model):
    program = models.ForeignKey(Program, on_delete=models.CASCADE, related_name='batch_categories')
    name = models.CharField(max_length=100)

    class Meta:
        verbose_name_plural = "Batch Categories"

    def __str__(self):
        return self.name
