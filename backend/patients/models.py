from django.db import models


class Patient(models.Model):
    name = models.CharField(max_length=100, db_index=True)
    age = models.PositiveSmallIntegerField()
    gender = models.CharField(max_length=20)
    ward = models.CharField(max_length=50, db_index=True)
    department = models.CharField(max_length=50, db_index=True)
    doctor = models.CharField(max_length=100, db_index=True)
    admission_date = models.DateField()
    status = models.CharField(max_length=20, default="Admitted")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    phone=models.CharField(max_length=15, default="")

    class Meta:
        ordering = ["-admission_date", "-id"]

    def to_dict(self):
        return {
            "id": self.id,
            "name": self.name,
            "age": self.age,
            "gender": self.gender,
            "ward": self.ward,
            "department": self.department,
            "doctor": self.doctor,
            "admission_date": self.admission_date.isoformat(),
            "status": self.status,
            "phone": self.phone
        }