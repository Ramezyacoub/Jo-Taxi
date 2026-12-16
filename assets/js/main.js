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
  const AIRPORT_NAME = "Hurghada International Airport (HRG)";
  const AIRPORT_SERVICE = "Hurghada Airport (HRG) Transfer";

  const serviceTabs = document.querySelectorAll(".service-tab");
  const serviceTypeInput = document.getElementById("serviceType");
  const airportDirectionInput = document.getElementById("airportDirection");
  const airportDirectionBar = document.getElementById("airportDirectionBar");
  const directionBtns = document.querySelectorAll(".direction-btn");
  const swapAirportBtn = document.getElementById("swapAirportBtn");
  const pickupLabel = document.getElementById("pickupLabel");
  const dropoffLabel = document.getElementById("dropoffLabel");
  const pickupInput = document.getElementById("pickupLocation");
  const dropoffInput = document.getElementById("dropoffLocation");
  const luggageField = document.getElementById("luggageField");
  const airportExtraRow = document.getElementById("airportExtraRow");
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
      isAirport: true,
    },
    "Hotel & Resort Pickup": {
      isAirport: false,
      pickupLabel: "Pickup Hotel / Resort",
      dropoffLabel: "Drop-off Destination",
      pickupPlaceholder: "e.g., Steigenberger, Rixos, Sunrise Resort...",
      dropoffPlaceholder: "e.g., Hurghada Marina, Senzo Mall, Restaurant...",
    },
    "Private Hire & City Tour": {
      isAirport: false,
      pickupLabel: "Pickup Hotel / Address",
      dropoffLabel: "Tour Route / Places to Visit",
      pickupPlaceholder: "Your Hurghada hotel or address",
      dropoffPlaceholder: "e.g., Half-Day Hurghada Tour / El Gouna / Marina",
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

  function applyAirportDirection(dir, shouldSwapExisting) {
    const normalized = dir === "to" ? "to" : "from";
    const prevDir = airportDirectionInput ? airportDirectionInput.value : "from";
    if (airportDirectionInput) airportDirectionInput.value = normalized;

    directionBtns.forEach((btn) => {
      const active = btn.dataset.direction === normalized;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    if (shouldSwapExisting && prevDir !== normalized && pickupInput && dropoffInput) {
      const oldPickup = pickupInput.value;
      const oldDropoff = dropoffInput.value;
      pickupInput.value = oldDropoff;
      dropoffInput.value = oldPickup;
    }

    if (normalized === "from") {
      if (pickupLabel) pickupLabel.textContent = "Pickup Location (Airport)";
      if (dropoffLabel) dropoffLabel.textContent = "Drop-off Hotel / Resort";
      if (pickupInput) {
        pickupInput.placeholder = AIRPORT_NAME;
        if (!pickupInput.value || pickupInput.value === AIRPORT_NAME) {
          pickupInput.value = AIRPORT_NAME;
        }
      }
      if (dropoffInput) {
        dropoffInput.placeholder = "e.g., El Gouna, Sahl Hasheesh, Makadi Bay, Hotel...";
        if (dropoffInput.value === AIRPORT_NAME) {
          dropoffInput.value = "";
        }
      }
      if (signNameLabel) signNameLabel.textContent = "Name on Pickup Sign";
      if (signNameInput) signNameInput.placeholder = "e.g., Mr. John Smith";
    } else {
      if (pickupLabel) pickupLabel.textContent = "Pickup Hotel / Resort";
      if (dropoffLabel) dropoffLabel.textContent = "Drop-off Location (Airport)";
      if (pickupInput) {
        pickupInput.placeholder = "e.g., El Gouna, Sahl Hasheesh, Makadi Bay, Hotel...";
        if (pickupInput.value === AIRPORT_NAME) {
          pickupInput.value = "";
        }
      }
      if (dropoffInput) {
        dropoffInput.placeholder = AIRPORT_NAME;
        if (!dropoffInput.value || dropoffInput.value === AIRPORT_NAME) {
          dropoffInput.value = AIRPORT_NAME;
        }
      }
      if (signNameLabel) signNameLabel.textContent = "Name on Pickup Sign";
      if (signNameInput) signNameInput.placeholder = "e.g., Mr. John Smith";
    }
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

    const isAirport = Boolean(cfg.isAirport);

    if (airportDirectionBar) airportDirectionBar.classList.toggle("is-hidden", !isAirport);
    if (luggageField) luggageField.classList.toggle("is-hidden", !isAirport);
    if (airportExtraRow) airportExtraRow.classList.toggle("is-hidden", !isAirport);
    if (flightField) flightField.classList.toggle("is-hidden", !isAirport);
    if (signNameInput) signNameInput.required = isAirport;

    if (isAirport) {
      const currentDir = airportDirectionInput ? airportDirectionInput.value : "from";
      applyAirportDirection(currentDir, false);
    } else {
      if (pickupLabel) pickupLabel.textContent = cfg.pickupLabel;
      if (dropoffLabel) dropoffLabel.textContent = cfg.dropoffLabel;
      if (pickupInput) {
        pickupInput.placeholder = cfg.pickupPlaceholder;
        if (pickupInput.value === AIRPORT_NAME) pickupInput.value = "";
      }
      if (dropoffInput) {
        dropoffInput.placeholder = cfg.dropoffPlaceholder;
        if (dropoffInput.value === AIRPORT_NAME) dropoffInput.value = "";
      }
    }
  }

  serviceTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      applyServiceTab(tab.dataset.service);
    });
  });

  directionBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyAirportDirection(btn.dataset.direction, true);
    });
  });

  if (swapAirportBtn) {
    swapAirportBtn.addEventListener("click", () => {
      const currentDir = airportDirectionInput ? airportDirectionInput.value : "from";
      applyAirportDirection(currentDir === "from" ? "to" : "from", true);
    });
  }

  // Allow service/route buttons on the page to pre-fill or open WhatsApp directly
  document.querySelectorAll("[data-prefill-service]").forEach((btn) => {
    btn.addEventListener("click", () => {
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
        (serviceTypeInput && serviceTypeInput.value) || AIRPORT_SERVICE;
      const isAirport = service === AIRPORT_SERVICE;
      const airportDir =
        airportDirectionInput && airportDirectionInput.value === "to"
          ? "Hotel to Hurghada Airport (HRG)"
          : "Hurghada Airport (HRG) to Hotel";
      const pickup =
        (pickupInput && pickupInput.value.trim()) || "Hurghada";
      const dropoff =
        (dropoffInput && dropoffInput.value.trim()) || "To be confirmed";
      const date = (dateInput && dateInput.value) || "Flexible";
      const time = (timeInput && timeInput.value) || "Flexible";
      const passengers =
        (passengersInput && passengersInput.value) || "1-3 Passengers (Sedan)";

      const lines = [
        "Hello Jo Taxi! I would like to book a ride in Hurghada:",
        "",
        `Service: ${isAirport ? `${service} (${airportDir})` : service}`,
      ];

      if (isAirport && signNameInput && signNameInput.value.trim()) {
        lines.push(`Name on Pickup Sign: ${signNameInput.value.trim()}`);
      }

      lines.push(`Pickup: ${pickup}`);
      lines.push(`Drop-off / Tour: ${dropoff}`);
      lines.push(`Date & Time: ${date} at ${time}`);
      lines.push(`Vehicle / Passengers: ${passengers}`);

      if (isAirport) {
        const luggage = (luggageInput && luggageInput.value) || "1-2 Suitcases";
        lines.push(`Luggage: ${luggage}`);
        if (flightInput && flightInput.value.trim()) {
          lines.push(`Flight Number: ${flightInput.value.trim()}`);
        }
      }

      lines.push("", "Please confirm availability and fixed price. Thank you!");

      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        lines.join("\n")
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
