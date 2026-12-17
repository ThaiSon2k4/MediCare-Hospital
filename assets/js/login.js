/* ==========================================================================
   MediCare Hospital — Login Portal
   Backend-ready authentication shell. This frontend never stores passwords,
   never hardcodes credentials and never pretends a sign-in succeeded.

   Backend responsibilities when integrated:
   - Verify credentials against securely hashed passwords.
   - Determine the user role (patient / administrator) server-side.
   - Issue a secure session or token with appropriate protections.
   - Enforce role-based access control on every protected page and API.
   - Use HTTPS and protect against CSRF where session cookies are used.
   - Implement password reset with time-limited, single-use tokens.
   ========================================================================== */

(function () {
  "use strict";

  // Set this to the real authentication endpoint when a backend is available.
  var AUTH_ENDPOINT = "";

  var form = document.getElementById("loginForm");
  if (!form) return;

  var emailInput = document.getElementById("loginEmail");
  var passwordInput = document.getElementById("loginPassword");
  var toggleButton = document.getElementById("passwordToggle");
  var submitButton = document.getElementById("signInBtn");
  var notice = document.getElementById("loginNotice");
  var forgotLink = document.getElementById("forgotPasswordLink");
  var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var busy = false;

  function showNotice(type, message) {
    if (!notice) return;
    notice.className = "login-notice show " + type;
    notice.innerHTML = message;
  }

  function hideNotice() {
    if (!notice) return;
    notice.className = "login-notice";
    notice.textContent = "";
  }

  function setError(field, name, message) {
    var error = form.querySelector('[data-error-for="' + name + '"]');
    if (error) { error.textContent = message; error.style.display = "block"; }
    if (field) field.classList.add("is-invalid-field");
  }

  function clearError(field, name) {
    var error = form.querySelector('[data-error-for="' + name + '"]');
    if (error) { error.textContent = ""; error.style.display = "none"; }
    if (field) field.classList.remove("is-invalid-field");
  }

  function validate() {
    var valid = true;
    var email = emailInput.value.trim();
    var password = passwordInput.value;

    if (!email) { setError(emailInput, "email", "Please enter your email address."); valid = false; }
    else if (!emailPattern.test(email)) { setError(emailInput, "email", "Please enter a valid email address."); valid = false; }
    else clearError(emailInput, "email");

    if (!password) { setError(passwordInput, "password", "Please enter your password."); valid = false; }
    else clearError(passwordInput, "password");

    if (!valid) {
      showNotice("error", "<strong>Please check the highlighted fields.</strong> No sign-in request was sent.");
      if (emailInput.classList.contains("is-invalid-field")) emailInput.focus();
      else passwordInput.focus();
    }
    return valid;
  }

  function authenticate(credentials) {
    if (!AUTH_ENDPOINT) {
      return Promise.resolve({
        ok: false,
        error: "Sign-in is not available yet. Secure authentication will be enabled after backend integration. No credentials were sent or stored."
      });
    }

    return fetch(AUTH_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(credentials)
    })
      .then(function (response) {
        return response.json().catch(function () { return {}; }).then(function (data) {
          if (!response.ok) {
            return { ok: false, error: data.message || "Sign-in failed. Please check your credentials." };
          }
          // The role is supplied by the backend, never selected in this form.
          return { ok: true, role: data.role, redirect: data.redirect };
        });
      })
      .catch(function () {
        return { ok: false, error: "We could not reach the authentication service. Please try again later." };
      });
  }

  if (toggleButton && passwordInput) {
    toggleButton.addEventListener("click", function () {
      var show = passwordInput.type === "password";
      passwordInput.type = show ? "text" : "password";
      toggleButton.setAttribute("aria-label", show ? "Hide password" : "Show password");
      toggleButton.setAttribute("aria-pressed", show ? "true" : "false");
      toggleButton.innerHTML = show ? '<i class="bi bi-eye-slash"></i>' : '<i class="bi bi-eye"></i>';
      passwordInput.focus();
    });
  }

  if (forgotLink) {
    forgotLink.addEventListener("click", function (event) {
      event.preventDefault();
      showNotice("info",
        "<strong>Password recovery is not available yet.</strong> A secure reset flow will be added after backend integration. No reset email has been sent.");
    });
  }

  [emailInput, passwordInput].forEach(function (field) {
    if (!field) return;
    var name = field.id === "loginEmail" ? "email" : "password";
    field.addEventListener("blur", function () {
      if (field.value.trim()) clearError(field, name);
    });
  });
  emailInput.addEventListener("input", function () {
    if (emailInput.classList.contains("is-invalid-field")) clearError(emailInput, "email");
  });
  passwordInput.addEventListener("input", function () {
    if (passwordInput.classList.contains("is-invalid-field")) clearError(passwordInput, "password");
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (busy || !validate()) return;

    busy = true;
    var original = submitButton.innerHTML;
    submitButton.disabled = true;
    submitButton.innerHTML = '<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>Signing in...';
    hideNotice();

    // Never persist the password. "Remember me" is only passed to the backend,
    // which decides how to maintain a secure session.
    var credentials = {
      email: emailInput.value.trim(),
      password: passwordInput.value,
      remember: document.getElementById("rememberMe").checked
    };

    authenticate(credentials).then(function (result) {
      if (result.ok) {
        showNotice("success", "<strong>Sign-in verified by the server.</strong> Redirecting to your secure account area…");
        if (result.redirect) window.location.assign(result.redirect);
      } else {
        showNotice("error", result.error || "Sign-in failed. Please try again.");
      }
    }).finally(function () {
      busy = false;
      submitButton.disabled = false;
      submitButton.innerHTML = original;
      // Clear the password field after an attempt; credentials stay only in memory until then.
      passwordInput.value = "";
    });
  });
})();
