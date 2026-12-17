/* ==========================================================================
   MediCare Hospital — Patient Registration
   Complete frontend with backend-ready account creation. No fake accounts,
   no hardcoded credentials, no passwords in browser storage.

   Backend responsibilities when integrated:
   - Re-validate every field server-side and enforce unique email addresses.
   - Hash passwords with Argon2id or bcrypt; never store plaintext.
   - Verify email addresses before enabling sensitive account functions.
   - Use HTTPS, secure sessions/tokens, rate limiting and spam protection.
   - Apply server-side role-based access control (patients vs administrators).
   ========================================================================== */

(function () {
  "use strict";

  // Set to the real registration endpoint when a backend is available.
  var REGISTER_ENDPOINT = "";

  var form = document.getElementById("registerForm");
  if (!form) return;

  var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var phonePattern = /^[+]?[\d\s\-().]{9,18}$/;
  var MIN_PASSWORD = 12;
  var busy = false;

  var fields = {
    firstName: document.getElementById("firstName"),
    lastName: document.getElementById("lastName"),
    dob: document.getElementById("dob"),
    gender: document.getElementById("gender"),
    phone: document.getElementById("phone"),
    email: document.getElementById("email"),
    password: document.getElementById("password"),
    confirmPassword: document.getElementById("confirmPassword"),
    terms: document.getElementById("terms")
  };

  if (fields.dob) {
    var today = new Date();
    fields.dob.max = today.getFullYear() + "-" +
      String(today.getMonth() + 1).padStart(2, "0") + "-" +
      String(today.getDate()).padStart(2, "0");
  }

  function showNotice(type, message) {
    var el = document.getElementById("registerNotice");
    if (!el) return;
    el.className = "register-notice show " + type;
    el.innerHTML = message;
  }

  function hideNotice() {
    var el = document.getElementById("registerNotice");
    if (!el) return;
    el.className = "register-notice";
    el.textContent = "";
  }

  function setError(name, message) {
    var error = form.querySelector('[data-error-for="' + name + '"]');
    var field = fields[name];
    if (error) { error.textContent = message; error.style.display = "block"; }
    if (field) {
      field.classList.add("is-invalid-field");
      field.setAttribute("aria-invalid", "true");
    }
  }

  function clearError(name) {
    var error = form.querySelector('[data-error-for="' + name + '"]');
    var field = fields[name];
    if (error) { error.textContent = ""; error.style.display = "none"; }
    if (field) {
      field.classList.remove("is-invalid-field");
      field.removeAttribute("aria-invalid");
    }
  }

  function passwordScore(value) {
    if (!value) return 0;
    var score = 0;
    if (value.length >= MIN_PASSWORD) score = 1;
    if (score && /[A-Za-z]/.test(value) && /\d/.test(value)) score = 2;
    if (score === 2 && /[a-z]/.test(value) && /[A-Z]/.test(value) && /[^A-Za-z0-9]/.test(value)) score = 3;
    return score;
  }

  function updateStrength() {
    var wrap = document.querySelector(".strength-wrap");
    var label = document.getElementById("strengthLabel");
    if (!wrap || !label) return;
    var score = passwordScore(fields.password.value);
    wrap.setAttribute("data-level", String(score));
    var labels = ["", "Weak — add letters and numbers", "Fair — add a symbol and mixed case for strong", "Strong password"];
    label.textContent = labels[score] || "Use at least " + MIN_PASSWORD + " characters";
  }

  function validateField(name) {
    var field = fields[name];
    if (!field) return true;
    var value = field.type === "checkbox" ? field.checked : field.value.trim();
    var message = "";

    switch (name) {
      case "firstName":
        if (!value) message = "Please enter your first name.";
        break;
      case "lastName":
        if (!value) message = "Please enter your last name.";
        break;
      case "dob":
        if (!value) message = "Please enter your date of birth.";
        else if (new Date(value) > new Date()) message = "Date of birth cannot be in the future.";
        break;
      case "phone":
        if (!value) message = "Please enter a phone number.";
        else if (!phonePattern.test(value)) message = "Please enter a valid phone number.";
        break;
      case "email":
        if (!value) message = "Please enter an email address.";
        else if (!emailPattern.test(value)) message = "Please enter a valid email address.";
        break;
      case "password":
        if (!value) message = "Please create a password.";
        else if (value.length < MIN_PASSWORD) message = "Use at least " + MIN_PASSWORD + " characters.";
        else if (!(/[A-Za-z]/.test(value) && /\d/.test(value))) message = "Include both letters and numbers.";
        break;
      case "confirmPassword":
        if (!value) message = "Please confirm your password.";
        else if (value !== fields.password.value) message = "Passwords do not match.";
        break;
      case "terms":
        if (!value) message = "Please accept the Terms and Privacy Policy.";
        break;
      default:
        break;
    }

    if (message) { setError(name, message); return false; }
    clearError(name);
    return true;
  }

  function validateForm() {
    var order = ["firstName", "lastName", "dob", "phone", "email", "password", "confirmPassword", "terms"];
    var valid = true;
    var firstInvalid = null;
    order.forEach(function (name) {
      if (!validateField(name)) {
        valid = false;
        if (!firstInvalid) firstInvalid = fields[name];
      }
    });
    if (!valid) {
      showNotice("error", "<strong>Please check the highlighted fields.</strong> No account request was sent.");
      if (firstInvalid) {
        firstInvalid.focus();
        firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
    return valid;
  }

  function createAccount(payload) {
    if (!REGISTER_ENDPOINT) {
      return Promise.resolve({
        ok: false,
        error: "Account creation requires backend integration. No account was created and no information was sent or stored."
      });
    }

    return fetch(REGISTER_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(payload)
    })
      .then(function (response) {
        return response.json().catch(function () { return {}; }).then(function (data) {
          if (!response.ok) return { ok: false, error: data.message || "Registration failed. Please try again." };
          return { ok: true, redirect: data.redirect };
        });
      })
      .catch(function () {
        return { ok: false, error: "We could not reach the registration service. Please try again later." };
      });
  }

  ["password", "confirmPassword"].forEach(function (name) {
    var button = document.getElementById(name === "password" ? "passwordToggle" : "confirmPasswordToggle");
    var field = fields[name];
    if (!button || !field) return;
    button.addEventListener("click", function () {
      var show = field.type === "password";
      field.type = show ? "text" : "password";
      button.setAttribute("aria-label", show ? "Hide " + (name === "password" ? "password" : "confirm password") : "Show " + (name === "password" ? "password" : "confirm password"));
      button.setAttribute("aria-pressed", show ? "true" : "false");
      button.innerHTML = show ? '<i class="bi bi-eye-slash"></i>' : '<i class="bi bi-eye"></i>';
      field.focus();
    });
  });

  fields.password.addEventListener("input", function () {
    updateStrength();
    if (fields.password.classList.contains("is-invalid-field")) validateField("password");
    if (fields.confirmPassword.value) validateField("confirmPassword");
  });

  Object.keys(fields).forEach(function (name) {
    var field = fields[name];
    if (!field || name === "password") return;
    var eventName = field.tagName === "SELECT" || field.type === "date" || field.type === "checkbox" ? "change" : "blur";
    field.addEventListener(eventName, function () {
      if (field.value || field.checked || field.classList.contains("is-invalid-field")) validateField(name);
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (busy || !validateForm()) return;

    busy = true;
    var button = document.getElementById("createAccountBtn");
    var original = button.innerHTML;
    button.disabled = true;
    button.innerHTML = '<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Creating account...';
    hideNotice();

    var payload = {
      firstName: fields.firstName.value.trim(),
      lastName: fields.lastName.value.trim(),
      dob: fields.dob.value,
      gender: fields.gender.value,
      phone: fields.phone.value.trim(),
      email: fields.email.value.trim(),
      password: fields.password.value
    };

    createAccount(payload).then(function (result) {
      if (result.ok) {
        showNotice("success", "<strong>Account verified by the server.</strong> Redirecting to your new account area…");
        if (result.redirect) window.location.assign(result.redirect);
      } else {
        showNotice("error", result.error || "Registration failed. Please try again.");
      }
    }).finally(function () {
      busy = false;
      button.disabled = false;
      button.innerHTML = original;
      // Keep no password in the DOM after a submit attempt.
      fields.password.value = "";
      fields.confirmPassword.value = "";
      updateStrength();
    });
  });

  updateStrength();
})();
