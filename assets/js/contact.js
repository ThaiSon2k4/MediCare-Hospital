/* ==========================================================================
   MediCare Hospital — Contact Form (demonstration)
   Client-side validation and a single integration point for a future backend.

   Future backend responsibilities (PHP / MySQL / email delivery service):
   - Repeat all validation server-side; never trust client-side checks.
   - Sanitise and escape all submitted values before storage or emailing.
   - Add spam protection (rate limiting / captcha) and CSRF tokens.
   - Keep SMTP credentials and database credentials server-side only.
   - Only report "message delivered" after a real backend response.
   ========================================================================== */
(function () {
  "use strict";

  var form = document.getElementById("contactForm");
  if (!form) return;

  var fields = ["fullName", "email", "phone", "subject", "department", "message"];
  var required = ["fullName", "email", "phone", "subject", "message"];
  var MAX_MESSAGE = 1000;
  var MIN_MESSAGE = 10;
  var submitting = false;

  var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var phonePattern = /^[+]?[\d\s\-().]{9,18}$/;

  function setError(name, message) {
    var error = form.querySelector('[data-error-for="' + name + '"]');
    var field = document.getElementById(name);
    if (error) { error.textContent = message; error.style.display = "block"; }
    if (field) field.classList.add("is-invalid-field");
  }

  function clearError(name) {
    var error = form.querySelector('[data-error-for="' + name + '"]');
    var field = document.getElementById(name);
    if (error) { error.textContent = ""; error.style.display = "none"; }
    if (field) field.classList.remove("is-invalid-field");
  }

  function validateField(name) {
    var field = document.getElementById(name);
    if (!field) return true;
    var value = field.value.trim();
    var message = "";

    if (required.indexOf(name) !== -1 && !value) {
      message = "This field is required.";
    } else if (value && name === "email" && !emailPattern.test(value)) {
      message = "Please enter a valid email address.";
    } else if (value && name === "phone" && !phonePattern.test(value)) {
      message = "Please enter a valid phone number.";
    } else if (name === "message") {
      if (value.length < MIN_MESSAGE) message = "Please write at least " + MIN_MESSAGE + " characters.";
      else if (value.length > MAX_MESSAGE) message = "Please keep your message under " + MAX_MESSAGE + " characters.";
    }

    if (message) { setError(name, message); return false; }
    clearError(name);
    return true;
  }

  function updateCounter() {
    var counter = document.getElementById("charCount");
    var message = document.getElementById("message");
    if (!counter || !message) return;
    counter.textContent = message.value.length + " / " + MAX_MESSAGE + " characters";
    counter.style.color = message.value.length > MAX_MESSAGE ? "#dc3545" : "";
  }

  function validateForm() {
    var valid = true;
    var firstInvalid = null;
    required.concat("department").forEach(function (name) {
      if (!validateField(name)) {
        valid = false;
        if (!firstInvalid) firstInvalid = document.getElementById(name);
      }
    });
    if (firstInvalid) {
      firstInvalid.focus();
      firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    return valid;
  }

  /* The only place to swap in a real HTTP request when a backend is ready. */
  function submitContactRequest(payload) {
    return new Promise(function (resolve) {
      window.setTimeout(function () {
        resolve({ status: "demonstration", delivered: false });
      }, 900);
    });
  }

  function showAlert(type, message) {
    var success = document.getElementById("formSuccess");
    var error = document.getElementById("formError");
    if (success) success.classList.toggle("show", type === "success");
    if (error) error.classList.toggle("show", type === "error");
    var target = type === "success" ? success : error;
    if (target) target.innerHTML = message;
  }

  fields.forEach(function (name) {
    var field = document.getElementById(name);
    if (!field) return;
    var eventName = field.tagName === "SELECT" ? "change" : "blur";
    field.addEventListener(eventName, function () { validateField(name); });
    if (field.tagName !== "SELECT") {
      field.addEventListener("input", function () {
        if (field.classList.contains("is-invalid-field")) validateField(name);
      });
    }
  });

  var messageField = document.getElementById("message");
  if (messageField) {
    messageField.addEventListener("input", updateCounter);
    messageField.addEventListener("change", updateCounter);
  }
  updateCounter();

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (submitting) return; // prevent duplicate submission
    if (!validateForm()) {
      showAlert("error", "<strong>Please check the highlighted fields.</strong> No message was sent.");
      return;
    }

    submitting = true;
    var button = document.getElementById("submitContactBtn");
    var original = button.innerHTML;
    button.disabled = true;
    button.innerHTML = '<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Sending...';
    showAlert("error", "");
    showAlert("success", "");

    var payload = {
      fullName: document.getElementById("fullName").value.trim(),
      email: document.getElementById("email").value.trim(),
      phone: document.getElementById("phone").value.trim(),
      subject: document.getElementById("subject").value.trim(),
      department: document.getElementById("department").value,
      message: document.getElementById("message").value.trim()
    };

    submitContactRequest(payload)
      .then(function (response) {
        if (!response || response.status !== "demonstration") {
          throw new Error("Unexpected response");
        }
        showAlert("success",
          "<strong>Demonstration submitted successfully.</strong> This is a demo only — your message has <strong>not</strong> been delivered to the hospital. No data has been stored permanently.");
        form.reset();
        fields.forEach(clearError);
        updateCounter();
      })
      .catch(function () {
        showAlert("error",
          "<strong>We could not process the request.</strong> Please try again or contact us by phone. No message has been delivered.");
      })
      .finally(function () {
        submitting = false;
        button.disabled = false;
        button.innerHTML = original;
      });
  });
})();
