
/* =========================================================
   HAVENCREST HOTEL & SUITES
   Main JavaScript
   Built by ZEVRIONIS
========================================================= */

/* HOTEL CONFIGURATION
   Replace this placeholder with the hotel's real WhatsApp
   number before using the website for a real business.
   Format: country code + number, without + or spaces.
*/

const HOTEL_WHATSAPP = "2348000000000";


/* =========================================================
   1. CURRENT YEAR
========================================================= */

const currentYear = document.getElementById("currentYear");

if (currentYear) {
  currentYear.textContent = new Date().getFullYear();
}


/* =========================================================
   2. MOBILE NAVIGATION
========================================================= */

const menuToggle = document.getElementById("menuToggle");
const mainNavigation = document.getElementById("mainNavigation");

if (menuToggle && mainNavigation) {

  menuToggle.addEventListener("click", () => {

    const isOpen = mainNavigation.classList.toggle("active");

    menuToggle.setAttribute("aria-expanded", String(isOpen));

  });


  // Close menu after clicking a navigation link

  mainNavigation.querySelectorAll("a").forEach(link => {

    link.addEventListener("click", () => {

      mainNavigation.classList.remove("active");

      menuToggle.setAttribute("aria-expanded", "false");

    });

  });


  // Close menu when clicking outside

  document.addEventListener("click", event => {

    const clickedInsideMenu = mainNavigation.contains(event.target);
    const clickedToggle = menuToggle.contains(event.target);

    if (!clickedInsideMenu && !clickedToggle) {

      mainNavigation.classList.remove("active");

      menuToggle.setAttribute("aria-expanded", "false");

    }

  });


  // Close menu with Escape key

  document.addEventListener("keydown", event => {

    if (event.key === "Escape") {

      mainNavigation.classList.remove("active");

      menuToggle.setAttribute("aria-expanded", "false");

    }

  });

}


/* =========================================================
   3. DATE HELPERS
========================================================= */

function getLocalDateString(date = new Date()) {

  const year = date.getFullYear();

  const month = String(date.getMonth() + 1).padStart(2, "0");

  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;

}


function addDays(dateString, numberOfDays) {

  const date = new Date(`${dateString}T00:00:00`);

  date.setDate(date.getDate() + numberOfDays);

  return getLocalDateString(date);

}


/* =========================================================
   4. RESERVATION FORM DATE SETTINGS
========================================================= */

const checkInInput = document.getElementById("checkIn");

const checkOutInput = document.getElementById("checkOut");


if (checkInInput && checkOutInput) {

  const today = getLocalDateString();

  checkInInput.min = today;

  checkOutInput.min = addDays(today, 1);


  checkInInput.addEventListener("change", () => {

    if (!checkInInput.value) return;

    const minimumCheckout = addDays(checkInInput.value, 1);

    checkOutInput.min = minimumCheckout;

    if (
      checkOutInput.value &&
      checkOutInput.value < minimumCheckout
    ) {

      checkOutInput.value = minimumCheckout;

    }

  });

}


/* =========================================================
   5. AUTOMATIC ROOM SELECTION
========================================================= */

const roomTypeSelect = document.getElementById("roomType");

if (roomTypeSelect) {

  const parameters = new URLSearchParams(window.location.search);

  const selectedRoom = parameters.get("room");

  if (selectedRoom) {

    const matchingOption = Array.from(roomTypeSelect.options)
      .find(option => option.value === selectedRoom);

    if (matchingOption) {

      roomTypeSelect.value = selectedRoom;

    }

  }

}


/* =========================================================
   6. RESERVATION FORM
========================================================= */

const reservationForm = document.getElementById("reservationForm");

const formFeedback = document.getElementById("formFeedback");


if (reservationForm) {

  reservationForm.addEventListener("submit", event => {

    event.preventDefault();


    // Collect guest information

    const guestName = document.getElementById("guestName")?.value.trim() || "";

    const guestPhone = document.getElementById("guestPhone")?.value.trim() || "";

    const guestEmail = document.getElementById("guestEmail")?.value.trim() || "";

    const roomType = document.getElementById("roomType")?.value || "";

    const checkIn = document.getElementById("checkIn")?.value || "";

    const checkOut = document.getElementById("checkOut")?.value || "";

    const guestCount = document.getElementById("guestCount")?.value || "";

    const guestMessage = document.getElementById("guestMessage")?.value.trim() || "";

    const privacyConsent = document.getElementById("privacyConsent");


    // Feedback helper

    function showFeedback(message, type = "error") {

      if (!formFeedback) return;

      formFeedback.textContent = message;

      formFeedback.className = `form-feedback ${type}`;

      formFeedback.setAttribute("role", "status");

    }


    // Required field validation

    if (
      !guestName ||
      !guestPhone ||
      !roomType ||
      !checkIn ||
      !checkOut ||
      !guestCount
    ) {

      showFeedback("Please complete all required fields.");

      return;

    }


    // Consent validation

    if (privacyConsent && !privacyConsent.checked) {

      showFeedback("Please agree to the information notice before continuing.");

      return;

    }


    // Date validation

    const today = getLocalDateString();

    if (checkIn < today) {

      showFeedback("Your check-in date cannot be in the past.");

      return;

    }


    if (checkOut <= checkIn) {

      showFeedback("Check-out must be at least one day after check-in.");

      return;

    }


    // Phone number validation

    const phoneDigits = guestPhone.replace(/\D/g, "");

    if (phoneDigits.length < 7) {

      showFeedback("Please enter a valid phone number.");

      return;

    }


    // Guest count validation

    const numberOfGuests = Number(guestCount);

    if (!Number.isInteger(numberOfGuests) || numberOfGuests < 1) {

      showFeedback("Please enter a valid number of guests.");

      return;

    }


    // Prevent accidental use of the demo number

    if (
      HOTEL_WHATSAPP === "2348000000000" ||
      !/^\d{10,15}$/.test(HOTEL_WHATSAPP)
    ) {

      showFeedback(
        "This demo still has a placeholder WhatsApp number. Configure the hotel's real number in js/main.js before sending enquiries."
      );

      return;

    }


    // Build reservation enquiry

    const message = `
HAVENCREST HOTEL & SUITES
NEW RESERVATION ENQUIRY

Guest Name: ${guestName}

Guest Phone: ${guestPhone}

Guest Email: ${guestEmail || "Not provided"}

Room Type: ${roomType}

Check-in Date: ${checkIn}

Check-out Date: ${checkOut}

Number of Guests: ${numberOfGuests}

Additional Information:
${guestMessage || "No additional information provided."}

Please confirm room availability and the applicable pricing.

This is an enquiry, not a confirmed booking.
    `.trim();


    const whatsappURL =
      `https://wa.me/${HOTEL_WHATSAPP}?text=${encodeURIComponent(message)}`;


    showFeedback(
      "Your enquiry is ready. WhatsApp will open so you can review and send it to the hotel.",
      "success"
    );


    // Open WhatsApp

    const whatsappWindow = window.open(
      whatsappURL,
      "_blank",
      "noopener,noreferrer"
    );


    if (!whatsappWindow) {

      showFeedback(
        "WhatsApp could not open automatically. Please allow pop-ups or try again.",
        "error"
      );

    }

  });

}


/* =========================================================
   7. GENERAL INTERFACE IMPROVEMENTS
========================================================= */

// Add a loaded class after the page is ready

document.addEventListener("DOMContentLoaded", () => {

  document.body.classList.add("page-loaded");

});

