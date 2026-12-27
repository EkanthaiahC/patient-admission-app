import re
from datetime import datetime

from django.utils import timezone

OPTIONS = {
    "genders": ["Male", "Female", "Other"],
    "wards": ["General Ward", "ICU", "Emergency", "Pediatric Ward", "Maternity Ward", "Surgical Ward"],
    "departments": ["Cardiology", "Orthopedics", "Neurology", "Pediatrics", "General Medicine", "Gynecology", "Oncology"],
    "doctors": ["Dr. Anita Rao", "Dr. Rahul Mehta", "Dr. Sneha Iyer", "Dr. Karthik Nair", "Dr. Priya Sharma", "Dr. Arjun Reddy"],
    "statuses": ["Admitted", "Discharged"],
}

NAME_RE = re.compile(r"^[A-Za-z]+(?: [A-Za-z]+)*$")


def validate_patient(data):
    """Returns (errors, clean). errors is None when data is valid."""
    errors = {}
    if not isinstance(data, dict):
        return {"body": "Request body must be a JSON object."}, None

    # Name
    name = data.get("name")
    if not isinstance(name, str) or not name.strip():
        errors["name"] = "Name is required."
    else:
        name = " ".join(name.split())
        if not NAME_RE.match(name):
            errors["name"] = "Name must contain letters only."
        elif len(name) > 100:
            errors["name"] = "Name must be 100 characters or fewer."

    # Age
    age = data.get("age")
    if age is None or (isinstance(age, str) and not age.strip()):
        errors["age"] = "Age is required."
    else:
        try:
            if isinstance(age, bool):
                raise ValueError
            age_f = float(age)
            if age_f != int(age_f):
                raise ValueError
            age = int(age_f)
            if age < 0 or age > 120:
                errors["age"] = "Age must be between 0 and 120."
        except (ValueError, TypeError, OverflowError):
            errors["age"] = "Age must be a whole number."

    # Select fields
    for field, key in [("gender", "genders"), ("ward", "wards"), ("department", "departments"), ("doctor", "doctors")]:
        val = data.get(field)
        if not isinstance(val, str) or not val.strip():
            errors[field] = f"{field.capitalize()} is required."
        elif val not in OPTIONS[key]:
            errors[field] = f"Select a valid {field} from the list."

    # Admission date
    adm = data.get("admission_date")
    adm_date = None
    if not isinstance(adm, str) or not adm.strip():
        errors["admission_date"] = "Admission date is required."
    else:
        try:
            adm_date = datetime.strptime(adm, "%Y-%m-%d").date()
            if adm_date > timezone.localdate():
                errors["admission_date"] = "Admission date cannot be in the future."
        except ValueError:
            errors["admission_date"] = "Admission date must be a valid date (YYYY-MM-DD)."
            
    #phone 
    phone =str(data.get("phone", ""))
    if phone:
        if not re.match(r'^\+?\d{10,15}$', phone):
            errors["phone"] = "Phone number must be 10 digits, optionally starting with +."
    else:
        phone = ""

    # Status (optional, defaults to Admitted)
    status = data.get("status", "Admitted")
    if status not in OPTIONS["statuses"]:
        errors["status"] = "Status must be Admitted or Discharged."

    if errors:
        return errors, None

    return None, {
        "name": name,
        "age": age,
        "gender": data["gender"],
        "ward": data["ward"],
        "department": data["department"],
        "doctor": data["doctor"],
        "admission_date": adm_date,
        "status": status,
        "phone": phone
    }
