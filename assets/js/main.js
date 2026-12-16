/* ==========================================================================
   Jo Taxi Hurghada — Interactive WhatsApp Booking & UI Controller
   ========================================================================== */
(function () {
  "use strict";

  const WHATSAPP_NUMBER = "201113400175";

  // Mobile Menu Toggle
  const menuToggle = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mobileMenu.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileMenu.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Booking Widget Service Tabs & Dynamic Fields
  const serviceTabs = document.querySelectorAll(".service-tab");
  const serviceTypeInput = document.getElementById("serviceType");
  const pickupInput = document.getElementById("pickupLocation");
  const dropoffInput = document.getElementById("dropoffLocation");
  const flightField = document.getElementById("flightField");
  const flightInput = document.getElementById("flightNumber");
  const dateInput = document.getElementById("pickupDate");
  const timeInput = document.getElementById("pickupTime");
  const passengersInput = document.getElementById("passengers");
  const luggageInput = document.getElementById("luggageCount");
  const signNameInput = document.getElementById("signName");
  const signNameLabel = document.getElementById("signNameLabel");
  const bookingForm = document.getElementById("whatsappBookingForm");

  const SERVICE_CONFIG = {
    "Hurghada Airport (HRG) Transfer": {
      pickupPlaceholder: "Hurghada International Airport (HRG)",
      pickupDefault: "Hurghada International Airport (HRG)",
      dropoffPlaceholder: "e.g., Hotel name, El Gouna, Sahl Hasheesh...",
      signLabel: "Name on Pickup Sign",
      signPlaceholder: "e.g., Mr. John Smith",
      showFlight: true,
    },
    "Hotel & Resort Pickup": {
      pickupPlaceholder: "e.g., Steigenberger, Rixos, Sunrise Resort...",
      pickupDefault: "",
      dropoffPlaceholder: "e.g., Hurghada Marina, Senzo Mall, Restaurant...",
      signLabel: "Guest Name",
      signPlaceholder: "Name for driver pickup",
      showFlight: false,
    },
    "Private Hire & City Tour": {
      pickupPlaceholder: "Your Hurghada hotel or address",
      pickupDefault: "",
      dropoffPlaceholder: "e.g., Half-Day Hurghada Tour / El Gouna / Marina",
      signLabel: "Guest Name",
      signPlaceholder: "Name for driver pickup",
      showFlight: false,
    },
  };

  // Set default date to today for convenience
  if (dateInput) {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    const todayStr = `${yyyy}-${mm}-${dd}`;
    dateInput.min = todayStr;
    dateInput.value = todayStr;
  }

  function applyServiceTab(serviceName) {
    const cfg = SERVICE_CONFIG[serviceName];
    if (!cfg) return;

    serviceTabs.forEach((tab) => {
      const active = tab.dataset.service === serviceName;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    if (serviceTypeInput) serviceTypeInput.value = serviceName;

    if (pickupInput) {
      pickupInput.placeholder = cfg.pickupPlaceholder;
      if (
        cfg.pickupDefault &&
        (!pickupInput.value ||
          pickupInput.value === "Hurghada International Airport (HRG)")
      ) {
        pickupInput.value = cfg.pickupDefault;
      } else if (
        !cfg.pickupDefault &&
        pickupInput.value === "Hurghada International Airport (HRG)"
      ) {
        pickupInput.value = "";
      }
    }

    if (dropoffInput) {
      dropoffInput.placeholder = cfg.dropoffPlaceholder;
    }

    if (flightField) {
      flightField.classList.toggle("is-hidden", !cfg.showFlight);
    }

    if (signNameLabel && cfg.signLabel) {
      signNameLabel.textContent = cfg.signLabel;
    }

    if (signNameInput && cfg.signPlaceholder) {
      signNameInput.placeholder = cfg.signPlaceholder;
    }
  }

  serviceTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      applyServiceTab(tab.dataset.service);
    });
  });

  // Allow service/route buttons on the page to pre-fill or open WhatsApp directly
  document.querySelectorAll("[data-prefill-service]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const targetService = btn.dataset.prefillService;
      const targetDropoff = btn.dataset.prefillDropoff || "";
      if (targetService && SERVICE_CONFIG[targetService]) {
        applyServiceTab(targetService);
        if (dropoffInput && targetDropoff) {
          dropoffInput.value = targetDropoff;
        }
      }
    });
  });

  // Build formatted WhatsApp booking message on submit
  if (bookingForm) {
    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const service =
        (serviceTypeInput && serviceTypeInput.value) ||
        "Hurghada Airport (HRG) Transfer";
      const pickup =
        (pickupInput && pickupInput.value.trim()) || "Hurghada";
      const dropoff =
        (dropoffInput && dropoffInput.value.trim()) || "To be confirmed";
      const date = (dateInput && dateInput.value) || "Flexible";
      const time = (timeInput && timeInput.value) || "Flexible";
      const passengers =
        (passengersInput && passengersInput.value) || "1-3 Passengers (Sedan)";
      const luggage =
        (luggageInput && luggageInput.value) || "1-2 Suitcases";
      const signName =
        (signNameInput && signNameInput.value.trim()) || "Not provided";
      const isAirport =
        flightField && !flightField.classList.contains("is-hidden");
      const nameLabel = isAirport ? "Name on Pickup Sign" : "Guest Name";
      const flight =
        flightInput && isAirport && flightInput.value.trim()
          ? `\nFlight Number: ${flightInput.value.trim()}`
          : "";

      const message = [
        "Hello Jo Taxi! I would like to book a ride in Hurghada:",
        "",
        `Service: ${service}`,
        `${nameLabel}: ${signName}`,
        `Pickup: ${pickup}`,
        `Drop-off / Tour: ${dropoff}`,
        `Date & Time: ${date} at ${time}`,
        `Vehicle / Passengers: ${passengers}`,
        `Luggage: ${luggage}${flight}`,
        "",
        "Please confirm availability and fixed price. Thank you!",
      ].join("\n");

      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        message
      )}`;
      window.open(waUrl, "_blank", "noopener,noreferrer");
    });
  }

  // Keep footer copyright year current
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
