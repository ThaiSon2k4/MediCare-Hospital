/* ==========================================================================
   MediCare Hospital — Form Validation
   Client-side validation for appointment & contact forms.
   ========================================================================== */
(function () {
  "use strict";

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const phonePattern = /^[+]?[\d\s\-().]{9,18}$/;

  function fieldError(form, name) {
    return form.querySelector('[data-error-for="' + name + '"]');
  }

  function showError(form, field, message) {
    field.classList.add("is-invalid-field");
    field.setAttribute("aria-invalid", "true");
    const error = fieldError(form, field.name);
    if (error) {
      error.textContent = message;
      error.style.display = "block";
    }
  }

  function clearError(form, field) {
    field.classList.remove("is-invalid-field");
    field.removeAttribute("aria-invalid");
    const error = fieldError(form, field.name);
    if (error) {
      error.textContent = "";
      error.style.display = "none";
    }
  }

  function validateField(field) {
    const form = field.form;
    if (!form) return true;
    const value = field.value.trim();
    let message = "";

    if (field.required && !value) {
      message = "This field is required.";
    } else if (value && field.type === "email" && !emailPattern.test(value)) {
      message = "Please enter a valid email address.";
    } else if (value && (field.name === "phone" || field.type === "tel") && !phonePattern.test(value)) {
      message = "Please enter a valid phone number.";
    } else if (field.name === "message" && value.length < 10) {
      message = "Please write at least 10 characters.";
    }

    if (message) {
      showError(form, field, message);
      return false;
    }
    clearError(form, field);
    return true;
  }

  function initForm(form) {
    const fields = Array.from(form.querySelectorAll("input, select, textarea")).filter(
      (el) => el.name && !el.disabled && el.type !== "hidden"
    );

    fields.forEach((field) => {
      const eventName = field.tagName === "SELECT" || field.type === "date" ? "change" : "blur";
      field.addEventListener(eventName, () => validateField(field));
      field.addEventListener("input", () => {
        if (field.classList.contains("is-invalid-field")) validateField(field);
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let valid = true;
      let firstInvalid = null;

      fields.forEach((field) => {
        if (!validateField(field)) {
          valid = false;
          if (!firstInvalid) firstInvalid = field;
        }
      });

      const success = form.querySelector(".form-success");

      if (!valid) {
        if (success) success.style.display = "none";
        if (firstInvalid) {
          firstInvalid.focus();
          firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        return;
      }

      if (success) success.style.display = "block";
      form.reset();
      fields.forEach((field) => clearError(form, field));
      success?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  function init() {
    document.querySelectorAll("form[data-validate]").forEach(initForm);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
