/* ==========================================================================
   MediCare Hospital — Online Appointment Booking (demonstration)
   A multi-step booking wizard. No backend is connected: the submit function
   below is the single integration point for a future PHP/MySQL API, doctor
   scheduling system, appointment management system or email service.
   ========================================================================== */
(function () {
  "use strict";

  var doctors = window.MediCareDoctors || [];

  var DEPARTMENTS = [
    "Cardiology", "Neurology", "Pediatrics", "Dentistry", "Orthopedics",
    "General Medicine", "Dermatology", "Ophthalmology", "Obstetrics & Gynecology",
    "Emergency Medicine", "Radiology", "Internal Medicine"
  ];

  var DEPARTMENT_SLUGS = {
    cardiology: "Cardiology",
    neurology: "Neurology",
    pediatrics: "Pediatrics",
    dentistry: "Dentistry",
    orthopedics: "Orthopedics",
    "general-medicine": "General Medicine",
    dermatology: "Dermatology",
    ophthalmology: "Ophthalmology",
    "obstetrics-gynecology": "Obstetrics & Gynecology",
    emergency: "Emergency Medicine",
    radiology: "Radiology",
    laboratory: "Internal Medicine"
  };

  var TIME_SLOTS = ["08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM", "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM"];
  var DEMO_UNAVAILABLE_SLOTS = ["10:00 AM", "02:00 PM"];
  var BOOKING_WINDOW_DAYS = 60;
  var WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  var state = {
    step: 1,
    department: "",
    doctor: "",
    date: "",
    time: "",
    submitting: false,
    reference: "",
    viewMonth: null
  };

  var minDate = new Date();
  minDate.setHours(0, 0, 0, 0);
  var maxDate = new Date(minDate);
  maxDate.setDate(maxDate.getDate() + BOOKING_WINDOW_DAYS);
  state.viewMonth = new Date(minDate.getFullYear(), minDate.getMonth(), 1);

  function $(id) { return document.getElementById(id); }

  function iso(date) {
    return date.getFullYear() + "-" +
      String(date.getMonth() + 1).padStart(2, "0") + "-" +
      String(date.getDate()).padStart(2, "0");
  }

  function formatDate(value) {
    if (!value) return "";
    var parts = value.split("-");
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  }

  function escapeText(text) {
    return String(text).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------- Error helpers ---------- */
  function setError(name, message) {
    var el = document.querySelector('[data-error-for="' + name + '"]');
    if (!el) return;
    el.textContent = message;
    el.style.display = "block";
    var field = $(name);
    if (field) field.classList.add("is-invalid-field");
  }

  function clearError(name) {
    var el = document.querySelector('[data-error-for="' + name + '"]');
    if (el) { el.textContent = ""; el.style.display = "none"; }
    var field = $(name);
    if (field) field.classList.remove("is-invalid-field");
  }

  function clearAllErrors() {
    document.querySelectorAll(".form-error[data-error-for]").forEach(function (el) {
      el.textContent = "";
      el.style.display = "none";
    });
    document.querySelectorAll(".is-invalid-field").forEach(function (el) {
      el.classList.remove("is-invalid-field");
    });
  }

  /* ---------- Step navigation ---------- */
  function showStep(step) {
    state.step = step;
    document.querySelectorAll(".booking-step").forEach(function (el) {
      el.classList.toggle("active", Number(el.dataset.step) === step);
    });
    document.querySelectorAll(".progress-step").forEach(function (el) {
      var n = Number(el.dataset.progress);
      el.classList.toggle("active", n === step);
      el.classList.toggle("done", n < step);
    });
    if (step === 6) fillSummary();
    var shell = $("bookingShell");
    if (shell && shell.style.display !== "none") {
      shell.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  /* ---------- Step 1 → 2: doctors ---------- */
  function renderDoctors() {
    var container = $("doctorOptions");
    if (!container) return;

    var list = doctors.filter(function (d) { return d.specialty === state.department; });
    var html = '<button type="button" class="doctor-option' + (state.doctor === "any" ? " selected" : "") +
      '" data-doctor="any" aria-pressed="false">' +
      '<span class="any-icon"><i class="bi bi-people"></i></span>' +
      "<span><strong>Any Available Doctor</strong><small>Let us match you with a specialist</small></span>" +
      '<span class="radio-dot"></span></button>';

    if (!list.length) {
      html += '<p class="text-muted mb-0 w-100">No sample doctors are listed for this department yet.</p>';
    }

    list.forEach(function (doctor) {
      html += '<button type="button" class="doctor-option' + (state.doctor === doctor.id ? " selected" : "") +
        '" data-doctor="' + doctor.id + '" aria-pressed="false">' +
        '<img src="' + doctor.photo + '" alt="' + escapeText(doctor.name) + '" loading="lazy" />' +
        "<span><strong>" + escapeText(doctor.name) + "</strong><small>" +
        escapeText(doctor.specialty) + " · " + doctor.experience + " years</small></span>" +
        '<span class="radio-dot"></span></button>';
    });

    container.innerHTML = html;
    container.querySelectorAll(".doctor-option").forEach(function (button) {
      button.addEventListener("click", function () {
        container.querySelectorAll(".doctor-option").forEach(function (b) {
          b.classList.remove("selected");
          b.setAttribute("aria-pressed", "false");
        });
        button.classList.add("selected");
        button.setAttribute("aria-pressed", "true");
        state.doctor = button.dataset.doctor;
        clearError("doctor");
      });
    });
  }

  /* ---------- Step 3: date picker ---------- */
  function isDateDisabled(date) {
    if (date < minDate || date > maxDate) return true;
    if (date.getDay() === 0) return true; // Sundays closed in this demo
    return date.getDate() % 13 === 0; // example fully-booked dates
  }

  function renderDatePicker() {
    var grid = $("dateGrid");
    if (!grid) return;

    var year = state.viewMonth.getFullYear();
    var month = state.viewMonth.getMonth();
    $("calendarMonth").textContent = state.viewMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" });

    var firstMonth = new Date(minDate.getFullYear(), minDate.getMonth(), 1);
    var lastMonth = new Date(maxDate.getFullYear(), maxDate.getMonth(), 1);
    $("prevMonth").disabled = state.viewMonth <= firstMonth;
    $("nextMonth").disabled = state.viewMonth >= lastMonth;

    var html = WEEKDAYS.map(function (d) { return '<div class="date-weekday">' + d + "</div>"; }).join("");
    var leading = new Date(year, month, 1).getDay();
    for (var i = 0; i < leading; i++) html += "<span></span>";

    var lastDay = new Date(year, month + 1, 0).getDate();
    for (var day = 1; day <= lastDay; day++) {
      var current = new Date(year, month, day);
      var value = iso(current);
      var disabled = isDateDisabled(current);
      var selected = state.date === value;
      html += '<button type="button" class="date-cell' + (selected ? " selected" : "") +
        '" data-date="' + value + '"' + (disabled ? " disabled" : "") +
        ' aria-label="' + current.toDateString() + '">' + day + "</button>";
    }
    grid.innerHTML = html;

    grid.querySelectorAll(".date-cell:not(:disabled)").forEach(function (cell) {
      cell.addEventListener("click", function () {
        state.date = cell.dataset.date;
        $("selectedDateDisplay").textContent = "Selected date: " + formatDate(state.date);
        clearError("date");
        renderDatePicker();
      });
    });
  }

  /* ---------- Step 4: time slots ---------- */
  function renderTimeSlots() {
    var container = $("timeSlots");
    if (!container) return;

    container.innerHTML = TIME_SLOTS.map(function (slot) {
      var unavailable = DEMO_UNAVAILABLE_SLOTS.indexOf(slot) !== -1;
      var selected = state.time === slot;
      return '<button type="button" class="time-slot' + (selected ? " selected" : "") +
        '" data-time="' + slot + '"' + (unavailable ? " disabled title=\"Unavailable (demonstration data)\"" : "") +
        ">" + slot + "</button>";
    }).join("");

    container.querySelectorAll(".time-slot:not(:disabled)").forEach(function (button) {
      button.addEventListener("click", function () {
        state.time = button.dataset.time;
        $("selectedTimeDisplay").textContent = "Selected time: " + state.time;
        clearError("time");
        renderTimeSlots();
      });
    });
  }

  /* ---------- Validation ---------- */
  function validateStep(step) {
    var valid = true;
    if (step === 1 && !state.department) {
      setError("department", "Please select a department."); valid = false;
    }
    if (step === 2 && !state.doctor) {
      setError("doctor", "Please select a doctor or choose any available doctor."); valid = false;
    }
    if (step === 3 && !state.date) {
      setError("date", "Please choose an appointment date."); valid = false;
    }
    if (step === 4 && !state.time) {
      setError("time", "Please choose an appointment time."); valid = false;
    }
    if (step === 5) {
      var name = $("fullName").value.trim();
      var dob = $("dob").value;
      var gender = $("gender").value;
      var phone = $("phone").value.trim();
      var email = $("email").value.trim();
      var address = $("address").value.trim();
      var reason = $("reason").value.trim();

      if (!name) { setError("fullName", "Please enter your full name."); valid = false; }
      if (!dob) {
        setError("dob", "Please enter your date of birth."); valid = false;
      } else if (new Date(dob) > new Date()) {
        setError("dob", "Date of birth cannot be in the future."); valid = false;
      }
      if (!gender) { setError("gender", "Please select a gender."); valid = false; }
      if (!phone) { setError("phone", "Please enter a phone number."); valid = false; }
      else if (!/^[+]?[\d\s\-().]{9,18}$/.test(phone)) { setError("phone", "Please enter a valid phone number."); valid = false; }
      if (!email) { setError("email", "Please enter an email address."); valid = false; }
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { setError("email", "Please enter a valid email address."); valid = false; }
      if (!address) { setError("address", "Please enter your address."); valid = false; }
      if (!reason) { setError("reason", "Please tell us the reason for your visit."); valid = false; }
    }
    return valid;
  }

  /* ---------- Step 6: summary ---------- */
  function doctorLabel() {
    if (state.doctor === "any") return "Any Available Doctor";
    var doctor = doctors.find(function (d) { return d.id === state.doctor; });
    return doctor ? doctor.name : "Any Available Doctor";
  }

  function fillSummary() {
    $("summaryName").textContent = $("fullName").value.trim();
    $("summaryDepartment").textContent = state.department;
    $("summaryDoctor").textContent = doctorLabel();
    $("summaryDate").textContent = formatDate(state.date);
    $("summaryTime").textContent = state.time;
    $("summaryContact").textContent = $("phone").value.trim() + " · " + $("email").value.trim();
  }

  /* ---------- Submission (single backend integration point) ---------- */
  function submitBookingRequest(payload) {
    /* Future integration example:
       return fetch("/api/appointments", {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify(payload)
       }).then(function (r) { return r.json(); });
    */
    return new Promise(function (resolve) {
      window.setTimeout(function () {
        var suffix = Math.floor(100000 + Math.random() * 900000);
        resolve({ reference: "MC-" + new Date().getFullYear() + "-" + suffix, status: "pending" });
      }, 900);
    });
  }

  function successRow(label, value) {
    return "<li><span>" + label + "</span><strong>" + escapeText(value) + "</strong></li>";
  }

  function showSuccess(result) {
    $("bookingShell").style.display = "none";
    $("bookingSuccess").style.display = "block";
    $("successRef").textContent = result.reference;
    $("successName").textContent = $("fullName").value.trim();
    $("successDoctor").textContent = doctorLabel();
    $("successDepartment").textContent = state.department;
    $("successDate").textContent = formatDate(state.date);
    $("successTime").textContent = state.time;
    $("successDetailsList").innerHTML =
      successRow("Booking Reference", result.reference) +
      successRow("Patient Name", $("fullName").value.trim()) +
      successRow("Department", state.department) +
      successRow("Doctor", doctorLabel()) +
      successRow("Appointment Date", formatDate(state.date)) +
      successRow("Appointment Time", state.time) +
      successRow("Phone", $("phone").value.trim()) +
      successRow("Email", $("email").value.trim()) +
      successRow("Status", "Pending Confirmation");
    $("bookingSuccess").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function submitBooking() {
    if (state.submitting) return; // prevent duplicate submission
    state.submitting = true;
    var button = $("confirmBookingBtn");
    button.disabled = true;
    button.innerHTML = '<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Submitting request...';

    var payload = {
      department: state.department,
      doctor: state.doctor,
      date: state.date,
      time: state.time,
      patient: {
        fullName: $("fullName").value.trim(),
        dob: $("dob").value,
        gender: $("gender").value,
        phone: $("phone").value.trim(),
        email: $("email").value.trim(),
        address: $("address").value.trim(),
        reason: $("reason").value.trim(),
        notes: $("notes").value.trim()
      }
    };

    submitBookingRequest(payload).then(function (result) {
      showSuccess(result);
      state.submitting = false;
      button.disabled = false;
      button.innerHTML = "Confirm Appointment";
    });
  }

  /* ---------- Wiring ---------- */
  function prefillFromUrl() {
    var params = new URLSearchParams(location.search);
    var deptParam = params.get("department");
    var doctorParam = params.get("doctor");

    if (doctorParam) {
      var doctor = doctors.find(function (d) { return d.id === doctorParam; });
      if (doctor) {
        state.department = doctor.specialty;
        state.doctor = doctor.id;
      }
    } else if (deptParam && DEPARTMENT_SLUGS[deptParam]) {
      state.department = DEPARTMENT_SLUGS[deptParam];
    }

    if (state.department) {
      $("department").value = state.department;
      renderDoctors();
    }
  }

  function init() {
    if (!$("bookingShell")) return;

    $("bookingForm").addEventListener("submit", function (event) { event.preventDefault(); });

    DEPARTMENTS.forEach(function (name) {
      var option = document.createElement("option");
      option.value = name;
      option.textContent = name;
      $("department").appendChild(option);
    });

    prefillFromUrl();
    renderDatePicker();
    renderTimeSlots();

    $("department").addEventListener("change", function () {
      state.department = $("department").value;
      state.doctor = "";
      renderDoctors();
      clearError("department");
      clearError("doctor");
    });

    $("prevMonth").addEventListener("click", function () {
      state.viewMonth = new Date(state.viewMonth.getFullYear(), state.viewMonth.getMonth() - 1, 1);
      renderDatePicker();
    });
    $("nextMonth").addEventListener("click", function () {
      state.viewMonth = new Date(state.viewMonth.getFullYear(), state.viewMonth.getMonth() + 1, 1);
      renderDatePicker();
    });

    document.querySelectorAll("[data-next]").forEach(function (button) {
      button.addEventListener("click", function () {
        var current = state.step;
        if (!validateStep(current)) return;
        showStep(current + 1);
      });
    });

    document.querySelectorAll("[data-prev]").forEach(function (button) {
      button.addEventListener("click", function () { showStep(state.step - 1); });
    });

    $("confirmBookingBtn").addEventListener("click", submitBooking);

    $("viewDetailsBtn").addEventListener("click", function () {
      var panel = $("successDetails");
      var visible = panel.style.display === "block";
      panel.style.display = visible ? "none" : "block";
      $("viewDetailsBtn").textContent = visible ? "View Appointment Details" : "Hide Appointment Details";
    });

    ["fullName", "dob", "gender", "phone", "email", "address", "reason"].forEach(function (id) {
      var field = $(id);
      if (!field) return;
      var eventName = field.tagName === "SELECT" || field.type === "date" ? "change" : "blur";
      field.addEventListener(eventName, function () { clearError(id); });
    });

    showStep(1);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
