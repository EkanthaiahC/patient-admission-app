from django.http import JsonResponse
from django.urls import include, path


def home(request):
    return JsonResponse({"message": "Patient Admission API is running"})


urlpatterns = [
    path("", home),
    path("api/", include("patients.urls")),
]