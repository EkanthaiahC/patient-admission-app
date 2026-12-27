import json

from django.http import JsonResponse
from django.views.decorators.http import require_http_methods

from .models import Patient
from .validators import OPTIONS, validate_patient


def parse_json(request):
    try:
        return json.loads(request.body or b"{}")
    except (ValueError, UnicodeDecodeError):
        return None


def validation_error(errors):
    return JsonResponse(
        {"error": "Validation failed. Please fix the highlighted fields.", "errors": errors}, status=400
    )


def not_found():
    return JsonResponse({"error": "Patient not found."}, status=404)


def health(request):
    return JsonResponse({"status": "ok"})


def options(request):
    return JsonResponse(OPTIONS)


@require_http_methods(["GET", "POST"])
def patient_list(request):
    if request.method == "GET":
        qs = Patient.objects.all()
        search = request.GET.get("search", "").strip()
        if search:
            qs = qs.filter(name__icontains=search)
        for field in ("ward", "department", "doctor", "status", "gender"):
            value = request.GET.get(field, "").strip()
            if value:
                qs = qs.filter(**{field: value})
        return JsonResponse([p.to_dict() for p in qs], safe=False)

    # POST: create
    errors, clean = validate_patient(parse_json(request))
    if errors:
        return validation_error(errors)
    patient = Patient.objects.create(**clean)
    return JsonResponse(patient.to_dict(), status=201)


@require_http_methods(["GET", "PUT", "DELETE"])
def patient_detail(request, pk):
    try:
        patient = Patient.objects.get(pk=pk)
    except Patient.DoesNotExist:
        return not_found()

    if request.method == "GET":
        return JsonResponse(patient.to_dict())

    if request.method == "DELETE":
        patient.delete()
        return JsonResponse({"message": "Patient deleted."})

    # PUT: update
    errors, clean = validate_patient(parse_json(request))
    if errors:
        return validation_error(errors)
    for field, value in clean.items():
        setattr(patient, field, value)
    patient.save()
    return JsonResponse(patient.to_dict())


@require_http_methods(["PATCH"])
def discharge(request, pk):
    try:
        patient = Patient.objects.get(pk=pk)
    except Patient.DoesNotExist:
        return not_found()
    patient.status = "Discharged"
    patient.save()
    return JsonResponse(patient.to_dict())
