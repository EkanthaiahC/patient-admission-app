from django.urls import path

from . import views

urlpatterns = [
    path("health", views.health),
    path("options", views.options),
    path("patients", views.patient_list),
    path("patients/<int:pk>", views.patient_detail),
    path("patients/<int:pk>/discharge", views.discharge),
]
