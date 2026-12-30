// Global variables
let selectedAmount = 0;
let selectedCampaign = "General Impact Fund";

document.addEventListener("DOMContentLoaded", () => {
  // Mobile menu toggle
  const burgerBtn = document.getElementById("burgerBtn");
  const mainNav = document.getElementById("mainNav");
  if (burgerBtn && mainNav) {
    burgerBtn.addEventListener("click", () => mainNav.classList.toggle("open"));
  }

  // Initialize Swiper for Active Campaigns rotation
  if (typeof Swiper !== "undefined") {
    new Swiper(".campaign-swiper", {
      slidesPerView: 1,
      spaceBetween: 24,
      loop: true,
      speed: 750,
      grabCursor: true,
      autoplay: {
        delay: 3200,
        disableOnInteraction: false,
        pauseOnMouseEnter: true,
      },
      navigation: {
        nextEl: ".campaign-next",
        prevEl: ".campaign-prev",
      },
      pagination: {
        el: ".campaign-pagination",
        clickable: true,
      },
      breakpoints: {
        640: { slidesPerView: 2 },
        1024: { slidesPerView: 3 },
      },
    });
  }

  initializeQuotes();

  // Check URL query params (?amount=1500&campaign=Education%20for%20All)
  const params = new URLSearchParams(window.location.search);
  const qAmount = parseInt(params.get("amount"), 10);
  const qCampaign = params.get("campaign");
  if (qAmount > 0 || qCampaign) {
    openDonateForm(qCampaign || "", qAmount > 0 ? qAmount : 0);
  }
});

function quickDonate(amount) {
  document.querySelectorAll(".quick-amt-btn").forEach((b) => {
    b.classList.toggle("selected", b.textContent.replace(/[₹,]/g, "") === String(amount));
  });
  openDonateForm("", amount);
}

function openDonateForm(campaign = "", prefillAmount = 0) {
  const modal = document.getElementById("donate-modal");
  const campaignNameElement = document.getElementById("campaign-name");
  const campaignSelect = document.getElementById("campaign-select");

  selectedCampaign = campaign || "General Impact Fund";
  if (campaignSelect) {
    const matched = Array.from(campaignSelect.options).find((o) => o.value === selectedCampaign);
    if (matched) campaignSelect.value = selectedCampaign;
  }

  campaignNameElement.textContent = campaign
    ? `Supporting: ${campaign}`
    : "Your generosity can change lives";

  document.getElementById("donation-form").reset();
  if (campaignSelect) campaignSelect.value = selectedCampaign;

  selectedAmount = 0;
  document.getElementById("amount-value").textContent = "0";
  document.querySelectorAll(".amount-btn").forEach((btn) => btn.classList.remove("active"));

  if (prefillAmount > 0) {
    selectAmount(prefillAmount);
    const matchingPreset = Array.from(document.querySelectorAll(".amount-btn")).some(
      (b) => b.textContent.replace(/[₹,]/g, "") === String(prefillAmount)
    );
    if (!matchingPreset) {
      document.getElementById("custom-amount").value = prefillAmount;
    }
  }

  modal.style.display = "block";
  document.body.style.overflow = "hidden";
}

function closeDonateForm() {
  document.getElementById("donate-modal").style.display = "none";
  document.body.style.overflow = "auto";
}

function setFrequency(isMonthly, btn) {
  document.querySelectorAll(".freq-btn").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  document.getElementById("recurring").checked = isMonthly;
}

function selectPayMethod(btn) {
  document.querySelectorAll(".pay-method").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
}

function selectAmount(amount) {
  selectedAmount = amount;
  document.getElementById("amount-value").textContent = amount.toLocaleString("en-IN");
  document.getElementById("custom-amount").value = "";

  document.querySelectorAll(".amount-btn").forEach((btn) => {
    const btnVal = btn.textContent.replace(/[₹,]/g, "");
    btn.classList.toggle("active", btnVal === String(amount));
  });
}

function updateAmount(value) {
  const parsed = parseInt(value, 10);
  if (!isNaN(parsed) && parsed > 0) {
    selectedAmount = parsed;
    document.getElementById("amount-value").textContent = parsed.toLocaleString("en-IN");
    document.querySelectorAll(".amount-btn").forEach((btn) => btn.classList.remove("active"));
  } else {
    selectedAmount = 0;
    document.getElementById("amount-value").textContent = "0";
  }
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function processPayment() {
  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const campaignSelect = document.getElementById("campaign-select");
  if (campaignSelect) selectedCampaign = campaignSelect.value;

  if (!name || !email || !phone || selectedAmount <= 0) {
    alert("Please fill in your name, email, phone, and select a donation amount.");
    return;
  }

  if (!validateEmail(email)) {
    alert("Please enter a valid email address.");
    return;
  }

  const paymentModal = document.getElementById("payment-modal");
  paymentModal.style.display = "block";
  document.body.style.overflow = "hidden";

  const formData = new URLSearchParams();
  formData.append("name", name);
  formData.append("email", email);
  formData.append("phone", phone);
  formData.append("amount", selectedAmount);
  formData.append("campaign", selectedCampaign);
  formData.append("recurring", document.getElementById("recurring").checked ? "1" : "0");

  const showSuccess = () => {
    setTimeout(() => {
      paymentModal.style.display = "none";
      closeDonateForm();
      document.getElementById("success-amount").textContent = selectedAmount.toLocaleString("en-IN");
      document.getElementById("success-campaign").textContent = selectedCampaign;
      document.getElementById("receipt-ref").textContent =
        "Receipt ID: LCF-" + Math.floor(100000 + Math.random() * 900000);
      document.getElementById("success-modal").style.display = "block";
    }, 1200);
  };

  fetch("process_donation.php", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: formData.toString(),
  })
    .then(showSuccess)
    .catch(showSuccess);
}

function closeSuccessModal() {
  document.getElementById("success-modal").style.display = "none";
  document.body.style.overflow = "auto";
}

window.addEventListener("click", (event) => {
  if (event.target === document.getElementById("donate-modal")) closeDonateForm();
  if (event.target === document.getElementById("success-modal")) closeSuccessModal();
});

const quotes = [
  '"The best way to find yourself is to lose yourself in the service of others." — Mahatma Gandhi',
  '"We make a living by what we get, but we make a life by what we give." — Winston Churchill',
  '"No one has ever become poor by giving." — Anne Frank',
  '"Giving is not just about making a donation. It\'s about making a difference." — Kathy Calvin',
  '"The meaning of life is to find your gift. The purpose of life is to give it away." — Pablo Picasso',
];

let currentQuoteIndex = 0;

function rotateQuotes() {
  const quoteElement = document.getElementById("hero-quote");
  if (!quoteElement) return;
  quoteElement.style.opacity = 0;
  setTimeout(() => {
    currentQuoteIndex = (currentQuoteIndex + 1) % quotes.length;
    quoteElement.textContent = quotes[currentQuoteIndex];
    quoteElement.style.opacity = 1;
  }, 500);
}

function initializeQuotes() {
  const quoteElement = document.getElementById("hero-quote");
  if (!quoteElement) return;
  quoteElement.textContent = quotes[0];
  setInterval(rotateQuotes, 5000);
}
