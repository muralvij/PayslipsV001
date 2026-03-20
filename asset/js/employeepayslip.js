const DEFAULT_PAYSLIP_DETAILS = {
  employeeName: localStorage.getItem("payslipEmployeeName") || "Employee",
  employeeId: localStorage.getItem("payslipEmployeeId") || "",
  payPeriod: "Sep 1, 2026 - Sep 30, 2026",
  paidDays: 26,
  lossOfPayDays: 0,
  paymentDate: "Oct 15, 2026",
  basic: 15000,
  incentive: 1000,
  gross: 16000,
  incomeTax: 500,
  totalDeduction: 500,
  netPay: 15500,
  amountInWords: "Indian Rupee Fifteen Thousand Five Hundred Only"
};

const storedPayslipDetails = JSON.parse(localStorage.getItem("payslipDetails") || "null") || DEFAULT_PAYSLIP_DETAILS;
const employeeName = document.getElementById("employee-name");
const employeeId = document.getElementById("employee-id");
const payPeriod = document.getElementById("pay-period");
const paidDays = document.getElementById("paid-days");
const lossOfPayDays = document.getElementById("loss-of-pay-days");
const paymentDate = document.getElementById("payment-date");
const basicAmount = document.getElementById("basic-amount");
const incentiveAmount = document.getElementById("incentive-amount");
const grossEarnings = document.getElementById("gross-earnings");
const incomeTax = document.getElementById("income-tax");
const totalDeduction = document.getElementById("total-deduction");
const netPay = document.getElementById("net-pay");
const amountInWords = document.getElementById("amount-in-words");
const employeeSignatureName = document.getElementById("employee-signature-name");
const logoutLink = document.getElementById("logout-link");
const printButton = document.getElementById("print-btn");
const downloadButton = document.getElementById("download-btn");
const payslipCard = document.getElementById("employee-payslip-card");

employeeName.textContent = storedPayslipDetails.employeeName;
employeeId.textContent = storedPayslipDetails.employeeId;
payPeriod.textContent = storedPayslipDetails.payPeriod;
paidDays.textContent = storedPayslipDetails.paidDays;
lossOfPayDays.textContent = storedPayslipDetails.lossOfPayDays;
paymentDate.textContent = storedPayslipDetails.paymentDate;
basicAmount.innerHTML = formatCurrency(storedPayslipDetails.basic);
incentiveAmount.innerHTML = formatCurrency(storedPayslipDetails.incentive);
grossEarnings.innerHTML = formatCurrency(storedPayslipDetails.gross);
incomeTax.innerHTML = formatCurrency(storedPayslipDetails.incomeTax);
totalDeduction.innerHTML = formatCurrency(storedPayslipDetails.totalDeduction);
netPay.innerHTML = formatCurrency(storedPayslipDetails.netPay);
amountInWords.textContent = `Amount in words : ${storedPayslipDetails.amountInWords}`;
employeeSignatureName.textContent = storedPayslipDetails.employeeName;

logoutLink.addEventListener("click", () => {
  localStorage.removeItem("payslipEmployeeName");
  localStorage.removeItem("payslipEmployeeId");
  localStorage.removeItem("payslipDetails");
});

async function downloadPayslipPdf() {
  const safeName = storedPayslipDetails.employeeName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "employee";
  const previousLabel = downloadButton.innerHTML;

  if (!window.html2canvas || !window.jspdf) {
    alert("PDF library failed to load. Please check your internet connection and refresh the page.");
    return;
  }

  downloadButton.disabled = true;
  downloadButton.innerHTML = "<span>Preparing PDF...</span>";

  try {
    const canvas = await window.html2canvas(payslipCard, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#ffffff",
      letterRendering: true,
      logging: false,
      onclone: (clonedDocument) => {
        const clonedCard = clonedDocument.getElementById("employee-payslip-card");
        const clonedLogo = clonedCard?.querySelector(".company-logo");
        const exportStyle = clonedDocument.createElement("style");

        exportStyle.textContent = `
          .payslip-card,
          .payslip-card * {
            font-family: Arial, Helvetica, sans-serif !important;
            letter-spacing: normal !important;
            word-spacing: normal !important;
            font-kerning: normal !important;
            text-rendering: geometricPrecision !important;
          }
        `;

        clonedDocument.head.appendChild(exportStyle);

        if (clonedCard) {
          clonedCard.style.transform = "none";
          clonedCard.style.margin = "0";
          clonedCard.style.boxShadow = "none";
        }

        if (clonedLogo) {
          clonedLogo.src = new URL(clonedLogo.getAttribute("src"), window.location.href).href;
        }
      }
    });

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF("p", "mm", "a4");
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 10;
    const usableWidth = pageWidth - margin * 2;
    const fullImageHeight = (canvas.height * usableWidth) / canvas.width;
    const imageData = canvas.toDataURL("image/png");

    if (fullImageHeight <= pageHeight - margin * 2) {
      pdf.addImage(imageData, "PNG", margin, margin, usableWidth, fullImageHeight);
    } else {
      const pageCanvas = document.createElement("canvas");
      const pageContext = pageCanvas.getContext("2d");
      const pagePixelHeight = Math.floor((canvas.width * (pageHeight - margin * 2)) / usableWidth);
      let offsetY = 0;
      let pageIndex = 0;

      pageCanvas.width = canvas.width;
      pageCanvas.height = pagePixelHeight;

      while (offsetY < canvas.height) {
        pageContext.clearRect(0, 0, pageCanvas.width, pageCanvas.height);
        pageContext.fillStyle = "#ffffff";
        pageContext.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
        pageContext.drawImage(
          canvas,
          0,
          offsetY,
          canvas.width,
          pagePixelHeight,
          0,
          0,
          canvas.width,
          pagePixelHeight
        );

        if (pageIndex > 0) {
          pdf.addPage();
        }

        pdf.addImage(pageCanvas.toDataURL("image/png"), "PNG", margin, margin, usableWidth, pageHeight - margin * 2);
        offsetY += pagePixelHeight;
        pageIndex += 1;
      }
    }

    pdf.save(`${safeName}-payslip.pdf`);
  } catch (error) {
    console.error("Payslip PDF generation failed:", error);
    alert("Unable to generate PDF right now. Please refresh and try again.");
  } finally {
    downloadButton.disabled = false;
    downloadButton.innerHTML = previousLabel;
  }
}

printButton.addEventListener("click", () => {
  window.print();
});

downloadButton.addEventListener("click", () => {
  downloadPayslipPdf();
});

function formatCurrency(amount) {
  return `&#8377; ${Number(amount).toLocaleString("en-IN")}`;
}
