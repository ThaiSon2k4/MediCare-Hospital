/* ==========================================================================
   MediCare Hospital — Patient Dashboard (demonstration)
   All records below are clearly identified sample data. Nothing here is a
   real patient record, appointment, notification or medical measurement.

   Production requirements:
   - Require authenticated access; obtain patient identity from the backend session.
   - Patients must only ever see their own records.
   - Authorize every protected API request on the server.
   - Never store passwords or medical records in browser storage.
   - Use HTTPS and secure session handling; logout must invalidate the session.
   ========================================================================== */

(function () {
  "use strict";

  var DEMO = {
    patient: {
      firstName: "John",
      fullName: "John Anderson",
      id: "PT-DEMO-10024",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=85"
    },
    stats: [
      { label: "Upcoming Appointments", value: 2, icon: "bi-calendar2-check" },
      { label: "Completed Appointments", value: 12, icon: "bi-check-circle" },
      { label: "Medical Records", value: 8, icon: "bi-file-earmark-medical" },
      { label: "Prescriptions", value: 3, icon: "bi-capsule" }
    ],
    appointments: [
      { id: "APT001", doctor: "Dr. James Wilson", department: "Cardiology", date: "January 15, 2027", time: "09:00 AM", status: "Confirmed" },
      { id: "APT002", doctor: "Dr. Sarah Johnson", department: "Neurology", date: "January 20, 2027", time: "10:30 AM", status: "Pending" }
    ],
    activity: [
      { name: "General Checkup", date: "December 02, 2026", meta: "General Medicine Department" },
      { name: "Blood Test", date: "November 20, 2026", meta: "Laboratory Department" },
      { name: "Cardiology Consultation", date: "November 10, 2026", meta: "Cardiology Department" }
    ],
    doctors: [
      { name: "Dr. James Wilson", specialty: "Cardiology", photo: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=300&q=85" },
      { name: "Dr. Sarah Johnson", specialty: "Neurology", photo: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=300&q=85" },
      { name: "Dr. Michael Brown", specialty: "Pediatrics", photo: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=300&q=85" }
    ],
    notifications: [
      { title: "Appointment reminder", detail: "Sample: your cardiology visit is approaching.", date: "Dec 08, 2026", unread: true },
      { title: "Appointment status update", detail: "Sample: a request status was updated.", date: "Dec 06, 2026", unread: true },
      { title: "New medical record", detail: "Sample: a record entry was added.", date: "Dec 02, 2026", unread: false }
    ]
  };

  function $(id) { return document.getElementById(id); }

  function escapeText(value) {
    return String(value).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function matches(item, query) {
    return !query || JSON.stringify(item).toLowerCase().indexOf(query) !== -1;
  }

  function emptyState(message) {
    return '<div class="demo-empty"><i class="bi bi-inbox"></i>' + escapeText(message) + "</div>";
  }

  var toastTimer;
  function toast(message) {
    var el = $("demoToast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { el.classList.remove("show"); }, 3800);
  }

  /* ---------- Rendering ---------- */
  function renderStats() {
    var grid = $("statsGrid");
    if (!grid) return;
    grid.innerHTML = DEMO.stats.map(function (stat) {
      return '<div class="col-6 col-lg-3"><div class="stat-card">' +
        '<span class="stat-icon"><i class="bi ' + stat.icon + '"></i></span>' +
        '<div class="stat-value">' + stat.value + "</div>" +
        '<div class="stat-label">' + escapeText(stat.label) + "</div>" +
        "</div></div>";
    }).join("");
  }

  function renderAppointments(query) {
    var body = $("appointmentsBody");
    if (!body) return;
    var list = DEMO.appointments.filter(function (item) { return matches(item, query); });

    if (!list.length) {
      body.innerHTML = '<tr><td colspan="7">' + emptyState("No demo appointments match your search.") + "</td></tr>";
      return;
    }

    body.innerHTML = list.map(function (item) {
      var statusClass = item.status === "Confirmed" ? "status-confirmed" : "status-pending";
      return "<tr>" +
        "<td><strong>" + escapeText(item.id) + "</strong></td>" +
        "<td>" + escapeText(item.doctor) + "</td>" +
        "<td>" + escapeText(item.department) + "</td>" +
        "<td>" + escapeText(item.date) + "</td>" +
        "<td>" + escapeText(item.time) + "</td>" +
        '<td><span class="status-pill ' + statusClass + '">' + escapeText(item.status) + "</span></td>" +
        '<td><div class="row-actions">' +
          '<button type="button" class="row-btn" data-detail="' + item.id + '">View Details</button>' +
          '<button type="button" class="row-btn" data-reschedule="' + item.id + '">Reschedule</button>' +
          '<button type="button" class="row-btn danger" data-cancel="' + item.id + '">Cancel</button>' +
        "</div></td>" +
      "</tr>";
    }).join("");
  }

  function renderActivity(query) {
    var list = $("activityList");
    if (!list) return;
    var items = DEMO.activity.filter(function (item) { return matches(item, query); });
    list.innerHTML = items.length ? items.map(function (item) {
      return '<div class="activity-item">' +
        '<span class="activity-icon"><i class="bi bi-file-earmark-medical"></i></span>' +
        "<div><strong>" + escapeText(item.name) + "</strong>" +
        "<small>" + escapeText(item.date) + " · " + escapeText(item.meta) + "</small></div>" +
        '<button type="button" class="row-btn" data-activity="' + escapeText(item.name) + '">View Details</button>' +
        "</div>";
    }).join("") : emptyState("No demo activity matches your search.");
  }

  function renderDoctors(query) {
    var list = $("doctorsList");
    if (!list) return;
    var items = DEMO.doctors.filter(function (item) { return matches(item, query); });
    list.innerHTML = items.length ? items.map(function (doctor) {
      return '<div class="mini-doctor">' +
        '<img src="' + doctor.photo + '" alt="' + escapeText(doctor.name) + '" loading="lazy" />' +
        "<div><strong>" + escapeText(doctor.name) + "</strong><small>" + escapeText(doctor.specialty) + " · Demo profile</small></div>" +
        '<a class="row-btn" href="doctors.html">View Profile</a>' +
        "</div>";
    }).join("") : emptyState("No demo doctors match your search.");
  }

  function renderNotifications() {
    var list = $("notificationList");
    var dropdown = $("notificationDropdownList");
    var unread = DEMO.notifications.filter(function (n) { return n.unread; }).length;

    var badge = $("notificationBadge");
    if (badge) {
      badge.textContent = unread;
      badge.style.display = unread ? "grid" : "none";
    }

    var markup = DEMO.notifications.map(function (item) {
      return '<div class="notification-item ' + (item.unread ? "unread" : "read") + '">' +
        '<span class="notification-dot"></span>' +
        "<div><strong>" + escapeText(item.title) + "</strong>" +
        "<small>" + escapeText(item.date) + " · " + escapeText(item.detail) + "</small></div>" +
        "</div>";
    }).join("");

    if (list) list.innerHTML = markup;
    if (dropdown) dropdown.innerHTML = markup;
  }

  function renderAll(query) {
    renderAppointments(query);
    renderActivity(query);
    renderDoctors(query);
  }

  /* ---------- Sidebar ---------- */
  function initSidebar() {
    var sidebar = $("dashSidebar");
    var backdrop = $("sidebarBackdrop");
    var toggle = $("menuToggleBtn");

    function close() {
      if (sidebar) sidebar.classList.remove("open");
      if (backdrop) backdrop.classList.remove("show");
    }

    if (toggle) {
      toggle.addEventListener("click", function () {
        if (sidebar) sidebar.classList.toggle("open");
        if (backdrop) backdrop.classList.toggle("show");
      });
    }
    if (backdrop) backdrop.addEventListener("click", close);

    document.querySelectorAll(".dash-nav .nav-link").forEach(function (link) {
      link.addEventListener("click", function () {
        document.querySelectorAll(".dash-nav .nav-link").forEach(function (l) { l.classList.remove("active"); });
        link.classList.add("active");
        close();
        if (link.classList.contains("demo-link")) {
          toast("This section requires backend integration. No data was opened.");
        }
      });
    });

    document.querySelectorAll("[data-logout]").forEach(function (button) {
      button.addEventListener("click", function (event) {
        event.preventDefault();
        toast("Logout requires a secured backend session. No session was ended in this demo.");
      });
    });
  }

  /* ---------- Search ---------- */
  function initSearch() {
    var input = $("dashboardSearch");
    if (!input) return;
    input.addEventListener("input", function () {
      renderAll(input.value.trim().toLowerCase());
    });
  }

  /* ---------- Demo-only actions ---------- */
  function initDemoActions() {
    document.querySelectorAll("[data-demo-action]").forEach(function (button) {
      button.addEventListener("click", function (event) {
        event.preventDefault();
        toast(button.dataset.demoAction + " is not available yet. This is a demonstration dashboard.");
      });
    });
  }

  /* ---------- Appointment interactions ---------- */
  function initAppointments() {
    var body = $("appointmentsBody");
    if (!body) return;

    body.addEventListener("click", function (event) {
      var target = event.target.closest("button");
      if (!target) return;

      if (target.dataset.detail) {
        var item = DEMO.appointments.find(function (a) { return a.id === target.dataset.detail; });
        if (!item || !window.bootstrap) return;
        $("detailId").textContent = item.id;
        $("detailDoctor").textContent = item.doctor;
        $("detailDepartment").textContent = item.department;
        $("detailDate").textContent = item.date;
        $("detailTime").textContent = item.time;
        $("detailStatus").textContent = item.status;
        bootstrap.Modal.getOrCreateInstance($("appointmentDetailModal")).show();
      }

      if (target.dataset.reschedule) {
        toast("Rescheduling requires a connected booking service. No appointment was changed.");
      }

      if (target.dataset.cancel) {
        $("cancelAppointmentId").textContent = target.dataset.cancel;
        if (window.bootstrap) bootstrap.Modal.getOrCreateInstance($("cancelConfirmModal")).show();
      }
    });

    var confirmBtn = $("confirmCancelBtn");
    if (confirmBtn) {
      confirmBtn.addEventListener("click", function () {
        if (window.bootstrap) bootstrap.Modal.getOrCreateInstance($("cancelConfirmModal")).hide();
        toast("Demonstration only — no real appointment was cancelled.");
      });
    }

    var activityList = $("activityList");
    if (activityList) {
      activityList.addEventListener("click", function (event) {
        var button = event.target.closest("[data-activity]");
        if (!button) return;
        toast("Full medical records require authorized backend access. No record was opened.");
      });
    }
  }

  /* ---------- Init ---------- */
  function init() {
    renderStats();
    renderAll("");
    renderNotifications();
    initSidebar();
    initSearch();
    initDemoActions();
    initAppointments();

    var welcomeName = $("welcomeName");
    if (welcomeName) welcomeName.textContent = DEMO.patient.firstName;
    var greetingName = $("greetingName");
    if (greetingName) greetingName.textContent = DEMO.patient.firstName;
    var patientName = $("patientName");
    if (patientName) patientName.textContent = DEMO.patient.fullName;
    var patientId = $("patientId");
    if (patientId) patientId.textContent = DEMO.patient.id;
    document.querySelectorAll(".demo-avatar").forEach(function (img) { img.src = DEMO.patient.avatar; });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
