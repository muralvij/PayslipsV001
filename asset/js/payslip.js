const BASE_BASIC = 15000;
const INCENTIVE = 1000;
const INCOME_TAX = 500;
const TOTAL_PAID_DAYS = 26;

const storedEmployeeName = localStorage.getItem("payslipEmployeeName") || "Employee";
const storedEmployeeId = localStorage.getItem("payslipEmployeeId") || createRandomEmployeeId();

const employeeNameField = document.getElementById("employee-name");
const employeeIdField = document.getElementById("employee-id");
const paidDaysField = document.getElementById("paid-days");
const lossOfPayDaysField = document.getElementById("loss-of-pay-days");
const payPeriodMonthField = document.getElementById("pay-period-month");
const paymentDateField = document.getElementById("payment-date");
const payslipMonthLabel = document.getElementById("payslip-month-label");
const basicAmount = document.getElementById("basic-amount");
const incentiveAmount = document.getElementById("incentive-amount");
const grossEarnings = document.getElementById("gross-earnings");
const incomeTax = document.getElementById("income-tax");
const totalDeduction = document.getElementById("total-deduction");
const netPay = document.getElementById("net-pay");
const amountInWords = document.getElementById("amount-in-words");
const logoutLink = document.getElementById("logout-link");
const generateButton = document.getElementById("generate-btn");

employeeNameField.value = storedEmployeeName;
employeeIdField.value = storedEmployeeId;
paidDaysField.value = String(TOTAL_PAID_DAYS);

incentiveAmount.innerHTML = formatCurrency(INCENTIVE);
incomeTax.innerHTML = formatCurrency(INCOME_TAX);
totalDeduction.innerHTML = formatCurrency(INCOME_TAX);

updateSummary();

employeeNameField.addEventListener("input", persistManualDetails);
employeeIdField.addEventListener("input", persistManualDetails);
lossOfPayDaysField.addEventListener("input", updateSummary);
payPeriodMonthField.addEventListener("input", updateSummary);

logoutLink.addEventListener("click", () => {
  localStorage.removeItem("payslipEmployeeName");
  localStorage.removeItem("payslipEmployeeId");
  localStorage.removeItem("payslipDetails");
});

generateButton.addEventListener("click", () => {
  const employeeName = employeeNameField.value.trim();
  const employeeId = employeeIdField.value.trim();

  if (!employeeName) {
    employeeNameField.focus();
    alert("Please enter the employee name.");
    return;
  }

  if (!employeeId) {
    employeeIdField.focus();
    alert("Please enter the employee ID.");
    return;
  }

  const payslipDetails = buildPayslipData();

  localStorage.setItem("payslipEmployeeName", employeeName);
  localStorage.setItem("payslipEmployeeId", employeeId);
  localStorage.setItem("payslipDetails", JSON.stringify(payslipDetails));

  window.location.href = "employeepayslip.html";
});

function createRandomEmployeeId() {
  return `11${Math.floor(10000000 + Math.random() * 90000000)}`;
}

function persistManualDetails() {
  localStorage.setItem("payslipEmployeeName", employeeNameField.value.trim() || storedEmployeeName);
  localStorage.setItem("payslipEmployeeId", employeeIdField.value.trim() || storedEmployeeId);
}

function updateSummary() {
  const lossOfPayDays = clampLossOfPayDays(lossOfPayDaysField.value);
  const monthInfo = getMonthInfo(payPeriodMonthField.value);
  const adjustedBasic = calculateAdjustedBasic(lossOfPayDays);
  const gross = adjustedBasic + INCENTIVE;
  const net = gross - INCOME_TAX;

  lossOfPayDaysField.value = String(lossOfPayDays);
  paymentDateField.value = monthInfo.paymentDate;
  payslipMonthLabel.textContent = monthInfo.payslipMonth;
  basicAmount.innerHTML = formatCurrency(adjustedBasic);
  grossEarnings.innerHTML = formatCurrency(gross);
  netPay.innerHTML = formatCurrency(net);
  amountInWords.textContent = `Amount in words : Indian Rupee ${numberToWordsIndian(net)} Only`;

  persistManualDetails();
}

function buildPayslipData() {
  const lossOfPayDays = clampLossOfPayDays(lossOfPayDaysField.value);
  const monthInfo = getMonthInfo(payPeriodMonthField.value);
  const adjustedBasic = calculateAdjustedBasic(lossOfPayDays);
  const gross = adjustedBasic + INCENTIVE;
  const net = gross - INCOME_TAX;

  return {
    employeeName: employeeNameField.value.trim(),
    employeeId: employeeIdField.value.trim(),
    paidDays: TOTAL_PAID_DAYS,
    lossOfPayDays,
    payPeriod: monthInfo.payPeriod,
    paymentDate: monthInfo.paymentDate,
    payslipMonth: monthInfo.payslipMonth,
    basic: adjustedBasic,
    incentive: INCENTIVE,
    gross,
    incomeTax: INCOME_TAX,
    totalDeduction: INCOME_TAX,
    netPay: net,
    amountInWords: `Indian Rupee ${numberToWordsIndian(net)} Only`
  };
}

function clampLossOfPayDays(value) {
  const parsedValue = Number.parseInt(value, 10);

  if (Number.isNaN(parsedValue) || parsedValue < 0) {
    return 0;
  }

  return Math.min(parsedValue, TOTAL_PAID_DAYS);
}

function calculateAdjustedBasic(lossOfPayDays) {
  const perDayBasic = BASE_BASIC / TOTAL_PAID_DAYS;
  return Math.max(0, Math.round(BASE_BASIC - perDayBasic * lossOfPayDays));
}

function getMonthInfo(monthValue) {
  const today = new Date();
  const [yearValue, monthValueIndex] = (monthValue || "").split("-");
  const year = Number.parseInt(yearValue, 10) || today.getFullYear();
  const monthIndex = Number.parseInt(monthValueIndex, 10) - 1;
  const safeMonthIndex = Number.isNaN(monthIndex) ? today.getMonth() : monthIndex;
  const periodStart = new Date(year, safeMonthIndex, 1);
  const periodEnd = new Date(year, safeMonthIndex + 1, 0);
  const paymentDate = new Date(year, safeMonthIndex + 1, 15);

  return {
    payPeriod: `${formatDate(periodStart)} - ${formatDate(periodEnd)}`,
    paymentDate: formatDate(paymentDate),
    payslipMonth: paymentDate.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric"
    }).toUpperCase()
  };
}

function formatDate(date) {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

function formatCurrency(amount) {
  return `&#8377; ${amount.toLocaleString("en-IN")}`;
}

function numberToWordsIndian(number) {
  if (number === 0) {
    return "Zero";
  }

  const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

  function twoDigits(value) {
    if (value < 20) {
      return ones[value];
    }

    const tenPart = tens[Math.floor(value / 10)];
    const onePart = ones[value % 10];
    return `${tenPart}${onePart ? ` ${onePart}` : ""}`.trim();
  }

  function threeDigits(value) {
    const hundredPart = Math.floor(value / 100);
    const rest = value % 100;
    const hundredText = hundredPart ? `${ones[hundredPart]} Hundred` : "";
    const restText = rest ? twoDigits(rest) : "";
    return `${hundredText}${hundredText && restText ? " " : ""}${restText}`.trim();
  }

  const parts = [];
  const crore = Math.floor(number / 10000000);
  const lakh = Math.floor((number % 10000000) / 100000);
  const thousand = Math.floor((number % 100000) / 1000);
  const remainder = number % 1000;

  if (crore) {
    parts.push(`${twoDigits(crore)} Crore`);
  }

  if (lakh) {
    parts.push(`${twoDigits(lakh)} Lakh`);
  }

  if (thousand) {
    parts.push(`${twoDigits(thousand)} Thousand`);
  }

  if (remainder) {
    parts.push(threeDigits(remainder));
  }

  return parts.join(" ").trim();
}
