const form = document.querySelector(".login-form");
const identityInput = form.querySelector('input[name="identity"]');
const identityError = document.getElementById("identity-error");

function formatEmployeeName(value) {
  const cleanValue = value.includes("@") ? value.split("@")[0] : value;
  return cleanValue
    .replace(/[._-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(" ");
}

function validateIdentity() {
  const value = identityInput.value.trim();
  const isEmail = value.includes("@");
  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  const isValidUsername = /^[A-Za-z0-9._ -]{3,}$/.test(value);
  const isValid = isEmail ? isValidEmail : isValidUsername;

  if (!isValid) {
    identityInput.closest(".field").classList.add("invalid");
    identityInput.setAttribute("aria-invalid", "true");
    identityError.classList.add("show");
    return false;
  }

  identityInput.closest(".field").classList.remove("invalid");
  identityInput.removeAttribute("aria-invalid");
  identityError.classList.remove("show");
  return true;
}

identityInput.addEventListener("input", () => {
  if (identityError.classList.contains("show")) {
    validateIdentity();
  }
});

identityInput.addEventListener("blur", validateIdentity);

form.addEventListener("submit", (event) => {
  if (!validateIdentity()) {
    event.preventDefault();
    identityInput.focus();
    return;
  }

  event.preventDefault();
  const enteredValue = identityInput.value.trim();
  localStorage.setItem("payslipEmployeeName", formatEmployeeName(enteredValue));
  window.location.href = "payslip.html";
});
