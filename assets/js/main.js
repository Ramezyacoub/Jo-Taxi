/* ==========================================================================
   Jo Taxi Hurghada — Multilingual IP Detection, Language Switcher & Booking
   ========================================================================== */
(function () {
  "use strict";

  const WHATSAPP_NUMBER = "201113400175";
  const LANG_STORAGE_KEY = "jotaxi_preferred_lang";
  const GEO_CHECKED_KEY = "jotaxi_geo_checked";
  const PAGE_LANG = (document.documentElement.lang || "en")
    .slice(0, 2)
    .toLowerCase();

  // --------------------------------------------------------------------------
  // 1. SEO-Safe Country-IP Auto-Language Detection (DE -> German, RU -> Russian)
  //    - Skips search engine crawlers/bots so every locale indexes cleanly
  //    - Respects explicit manual selection saved in localStorage
  //    - Runs once per session on the default English entry page
  // --------------------------------------------------------------------------
  const BOT_REGEX =
    /bot|crawler|spider|slurp|googlebot|bingbot|yandex|baiduspider|duckduckbot|facebookexternalhit|twitterbot|whatsapp|linkedinbot|embedly|quora|pinterest|lighthouse|pagespeed/i;

  function resolveLocaleUrl(targetLang) {
    const isFileProtocol = window.location.protocol === "file:";
    const path = window.location.pathname;
    const isSubLocale = /\/(de|ru|ro|fr)(\/index\.html|\/)?$/i.test(path);

    if (targetLang === "en") {
      if (isFileProtocol) return isSubLocale ? "../index.html" : "index.html";
      return isSubLocale ? "../" : "./";
    }
    if (isFileProtocol) {
      return isSubLocale
        ? `../${targetLang}/index.html`
        : `${targetLang}/index.html`;
    }
    return isSubLocale ? `../${targetLang}/` : `${targetLang}/`;
  }

  async function detectCountryCode() {
    const endpoints = [
      {
        url: "https://api.country.is/",
        extract: (d) => d && d.country,
      },
      {
        url: "https://ipwho.is/?fields=country_code",
        extract: (d) => d && d.country_code,
      },
    ];

    for (const ep of endpoints) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 2200);
      try {
        const res = await fetch(ep.url, {
          signal: controller.signal,
          cache: "no-store",
        });
        clearTimeout(timer);
        if (!res.ok) continue;
        const data = await res.json();
        const code = String(ep.extract(data) || "").toUpperCase();
        if (code.length === 2) return code;
      } catch (_) {
        clearTimeout(timer);
      }
    }
    return null;
  }

  function runAutoGeoLanguage() {
    if (BOT_REGEX.test(navigator.userAgent || "")) return;

    let savedLang = null;
    let alreadyChecked = null;
    try {
      savedLang = localStorage.getItem(LANG_STORAGE_KEY);
      alreadyChecked = sessionStorage.getItem(GEO_CHECKED_KEY);
    } catch (_) {
      return;
    }

    // If user explicitly chose a language previously, respect it (never override)
    if (savedLang) return;

    // Only auto-detect on the default English entry page once per session
    if (PAGE_LANG !== "en" || alreadyChecked) return;

    try {
      sessionStorage.setItem(GEO_CHECKED_KEY, "1");
    } catch (_) {}

    detectCountryCode().then((countryCode) => {
      const COUNTRY_TO_LANG = {
        DE: "de",
        RU: "ru",
        RO: "ro",
        FR: "fr",
      };
      const targetLang = COUNTRY_TO_LANG[countryCode];
      if (targetLang) {
        window.location.replace(resolveLocaleUrl(targetLang));
      }
      // Otherwise remain on default English page
    });
  }

  runAutoGeoLanguage();

  // --------------------------------------------------------------------------
  // 2. Language Switcher Dropdown & Preference Persistence
  // --------------------------------------------------------------------------
  const langToggle = document.getElementById("langToggle");
  const langMenu = document.getElementById("langMenu");

  if (langToggle && langMenu) {
    langToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = langMenu.classList.toggle("is-open");
      langToggle.setAttribute("aria-expanded", String(isOpen));
    });

    document.addEventListener("click", (e) => {
      if (!langMenu.contains(e.target) && !langToggle.contains(e.target)) {
        langMenu.classList.remove("is-open");
        langToggle.setAttribute("aria-expanded", "false");
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        langMenu.classList.remove("is-open");
        langToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  document.querySelectorAll("[data-lang-choice]").forEach((link) => {
    link.addEventListener("click", () => {
      const chosen = link.getAttribute("data-lang-choice");
      if (chosen) {
        try {
          localStorage.setItem(LANG_STORAGE_KEY, chosen);
        } catch (_) {}
      }
    });
  });

  // --------------------------------------------------------------------------
  // 3. Mobile Navigation Drawer
  // --------------------------------------------------------------------------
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

  // --------------------------------------------------------------------------
  // 4. Localized Booking Widget Controller (EN / DE / RU)
  // --------------------------------------------------------------------------
  const LOCALE_STRINGS = {
    en: {
      airportName: "Hurghada International Airport (HRG)",
      airportService: "Hurghada Airport (HRG) Transfer",
      hotelService: "Hotel & Resort Pickup",
      tourService: "Private Hire & City Tour",
      fromPickupLabel: "Pickup Location (Airport)",
      fromDropoffLabel: "Drop-off Hotel / Resort",
      toPickupLabel: "Pickup Hotel / Resort",
      toDropoffLabel: "Drop-off Location (Airport)",
      hotelPlaceholder: "e.g., El Gouna, Sahl Hasheesh, Makadi Bay, Hotel...",
      hotelPickupLabel: "Pickup Hotel / Resort",
      hotelDropoffLabel: "Drop-off Destination",
      hotelPickupPlaceholder: "e.g., Steigenberger, Rixos, Sunrise Resort...",
      hotelDropoffPlaceholder: "e.g., Hurghada Marina, Senzo Mall, Restaurant...",
      tourPickupLabel: "Pickup Hotel / Address",
      tourDropoffLabel: "Tour Route / Places to Visit",
      tourPickupPlaceholder: "Your Hurghada hotel or address",
      tourDropoffPlaceholder: "e.g., Half-Day Hurghada Tour / El Gouna / Marina",
      signLabel: "Name on Pickup Sign",
      signPlaceholder: "e.g., Mr. John Smith",
      defaultVehicle: "1-3 Passengers (Sedan)",
      defaultLuggage: "1-2 Suitcases",
      dirFromText: "Hurghada Airport (HRG) to Hotel",
      dirToText: "Hotel to Hurghada Airport (HRG)",
      waGreeting: "Hello Jo Taxi! I would like to book a ride in Hurghada:",
      waService: "Service",
      waSignName: "Name on Pickup Sign",
      waPickup: "Pickup",
      waDropoff: "Drop-off / Tour",
      waDateTime: "Date & Time",
      waAt: "at",
      waVehicle: "Vehicle / Passengers",
      waLuggage: "Luggage",
      waFlight: "Flight Number",
      waClosing: "Please confirm availability and fixed price. Thank you!",
      waDefaultLoc: "Hurghada",
      waTbc: "To be confirmed",
      waFlexible: "Flexible",
    },
    de: {
      airportName: "Flughafen Hurghada (HRG)",
      airportService: "Flughafentransfer Hurghada (HRG)",
      hotelService: "Hotel- & Resort-Abholung",
      tourService: "Privatchauffeur & Stadtrundfahrt",
      fromPickupLabel: "Abholort (Flughafen)",
      fromDropoffLabel: "Zielhotel / Resort",
      toPickupLabel: "Abholhotel / Resort",
      toDropoffLabel: "Zielort (Flughafen)",
      hotelPlaceholder: "z. B. El Gouna, Sahl Hasheesh, Makadi Bay, Hotel...",
      hotelPickupLabel: "Abholhotel / Resort",
      hotelDropoffLabel: "Zielort",
      hotelPickupPlaceholder: "z. B. Steigenberger, Rixos, Sunrise Resort...",
      hotelDropoffPlaceholder: "z. B. Hurghada Marina, Senzo Mall, Restaurant...",
      tourPickupLabel: "Hotel / Abholadresse",
      tourDropoffLabel: "Wunschroute / Sehenswürdigkeiten",
      tourPickupPlaceholder: "Ihr Hotel oder Ihre Adresse in Hurghada",
      tourDropoffPlaceholder: "z. B. Halbtagestour Hurghada / El Gouna / Marina",
      signLabel: "Name auf dem Abholschild",
      signPlaceholder: "z. B. Familie Weber",
      defaultVehicle: "1-3 Personen (Sedan)",
      defaultLuggage: "1-2 Koffer",
      dirFromText: "Flughafen Hurghada (HRG) zum Hotel",
      dirToText: "Hotel zum Flughafen Hurghada (HRG)",
      waGreeting: "Hallo Jo Taxi! Ich möchte eine Fahrt in Hurghada buchen:",
      waService: "Service",
      waSignName: "Name auf dem Abholschild",
      waPickup: "Abholung",
      waDropoff: "Ziel / Tour",
      waDateTime: "Datum & Uhrzeit",
      waAt: "um",
      waVehicle: "Fahrzeug / Personen",
      waLuggage: "Gepäck",
      waFlight: "Flugnummer",
      waClosing: "Bitte bestätigen Sie Verfügbarkeit und Festpreis. Vielen Dank!",
      waDefaultLoc: "Hurghada",
      waTbc: "Wird noch genannt",
      waFlexible: "Flexibel",
    },
    ru: {
      airportName: "Аэропорт Хургады (HRG)",
      airportService: "Трансфер аэропорт Хургады (HRG)",
      hotelService: "Трансфер из отеля",
      tourService: "Личный водитель и экскурсии",
      fromPickupLabel: "Место подачи (Аэропорт)",
      fromDropoffLabel: "Отель / Пункт назначения",
      toPickupLabel: "Отель / Адрес подачи",
      toDropoffLabel: "Пункт назначения (Аэропорт)",
      hotelPlaceholder: "напр., Эль-Гуна, Сахл-Хашиш, Макади-Бэй, отель...",
      hotelPickupLabel: "Отель / Адрес подачи",
      hotelDropoffLabel: "Куда едем",
      hotelPickupPlaceholder: "напр., Rixos, Steigenberger, Sunrise Resort...",
      hotelDropoffPlaceholder: "напр., Hurghada Marina, Senzo Mall, ресторан...",
      tourPickupLabel: "Отель / Адрес в Хургаде",
      tourDropoffLabel: "Маршрут / Места для посещения",
      tourPickupPlaceholder: "Ваш отель или адрес в Хургаде",
      tourDropoffPlaceholder: "напр., Обзорная по Хургаде / Эль-Гуна / Марина",
      signLabel: "Имя для таблички встречи",
      signPlaceholder: "напр., Алексей Иванов",
      defaultVehicle: "1-3 пассажира (Седан)",
      defaultLuggage: "1-2 чемодана",
      dirFromText: "Аэропорт Хургады (HRG) → Отель",
      dirToText: "Отель → Аэропорт Хургады (HRG)",
      waGreeting: "Здравствуйте, Jo Taxi! Хочу забронировать поездку в Хургаде:",
      waService: "Услуга",
      waSignName: "Имя на табличке",
      waPickup: "Откуда",
      waDropoff: "Куда / Маршрут",
      waDateTime: "Дата и время",
      waAt: "в",
      waVehicle: "Автомобиль / Пассажиры",
      waLuggage: "Багаж",
      waFlight: "Номер рейса",
      waClosing: "Пожалуйста, подтвердите наличие авто и фиксированную цену. Спасибо!",
      waDefaultLoc: "Хургада",
      waTbc: "Уточню позже",
      waFlexible: "По согласованию",
    },
    ro: {
      airportName: "Aeroportul Internațional Hurghada (HRG)",
      airportService: "Transfer Aeroport Hurghada (HRG)",
      hotelService: "Preluare de la Hotel & Resort",
      tourService: "Șofer Privat & Tur de Oraș",
      fromPickupLabel: "Locul preluării (Aeroport)",
      fromDropoffLabel: "Hotel / Resort de destinație",
      toPickupLabel: "Hotel / Resort de preluare",
      toDropoffLabel: "Destinație (Aeroport)",
      hotelPlaceholder: "ex., El Gouna, Sahl Hasheesh, Makadi Bay, Hotel...",
      hotelPickupLabel: "Hotel / Resort de preluare",
      hotelDropoffLabel: "Destinație",
      hotelPickupPlaceholder: "ex., Steigenberger, Rixos, Sunrise Resort...",
      hotelDropoffPlaceholder: "ex., Hurghada Marina, Senzo Mall, Restaurant...",
      tourPickupLabel: "Hotel / Adresă din Hurghada",
      tourDropoffLabel: "Traseu dorit / Obiective",
      tourPickupPlaceholder: "Hotelul sau adresa dvs. din Hurghada",
      tourDropoffPlaceholder: "ex., Tur de jumătate de zi Hurghada / El Gouna / Marina",
      signLabel: "Nume pe pancarta de întâmpinare",
      signPlaceholder: "ex., Andrei Popescu",
      defaultVehicle: "1-3 Pasageri (Sedan)",
      defaultLuggage: "1-2 Valize",
      dirFromText: "Aeroport Hurghada (HRG) → Hotel",
      dirToText: "Hotel → Aeroport Hurghada (HRG)",
      waGreeting: "Bună ziua, Jo Taxi! Doresc să rezerv o cursă în Hurghada:",
      waService: "Serviciu",
      waSignName: "Nume pe pancartă",
      waPickup: "Preluare",
      waDropoff: "Destinație / Tur",
      waDateTime: "Data și ora",
      waAt: "la",
      waVehicle: "Mașină / Pasageri",
      waLuggage: "Bagaje",
      waFlight: "Număr zbor",
      waClosing: "Vă rog să confirmați disponibilitatea și prețul fix. Mulțumesc!",
      waDefaultLoc: "Hurghada",
      waTbc: "De confirmat",
      waFlexible: "Flexibil",
    },
    fr: {
      airportName: "Aéroport International d'Hurghada (HRG)",
      airportService: "Transfert Aéroport Hurghada (HRG)",
      hotelService: "Prise en charge Hôtel & Resort",
      tourService: "Chauffeur Privé & Visite de la Ville",
      fromPickupLabel: "Lieu de prise en charge (Aéroport)",
      fromDropoffLabel: "Hôtel / Resort de destination",
      toPickupLabel: "Hôtel / Resort de départ",
      toDropoffLabel: "Destination (Aéroport)",
      hotelPlaceholder: "ex. El Gouna, Sahl Hasheesh, Makadi Bay, Hôtel...",
      hotelPickupLabel: "Hôtel / Resort de prise en charge",
      hotelDropoffLabel: "Destination",
      hotelPickupPlaceholder: "ex. Steigenberger, Rixos, Sunrise Resort...",
      hotelDropoffPlaceholder: "ex. Hurghada Marina, Senzo Mall, Restaurant...",
      tourPickupLabel: "Hôtel / Adresse à Hurghada",
      tourDropoffLabel: "Itinéraire / Lieux à visiter",
      tourPickupPlaceholder: "Votre hôtel ou adresse à Hurghada",
      tourDropoffPlaceholder: "ex. Visite demi-journée Hurghada / El Gouna / Marina",
      signLabel: "Nom sur la pancarte d'accueil",
      signPlaceholder: "ex. M. Jean Dupont",
      defaultVehicle: "1-3 Passagers (Sedan)",
      defaultLuggage: "1-2 Valises",
      dirFromText: "Aéroport Hurghada (HRG) → Hôtel",
      dirToText: "Hôtel → Aéroport Hurghada (HRG)",
      waGreeting: "Bonjour Jo Taxi ! Je souhaite réserver un trajet à Hurghada :",
      waService: "Service",
      waSignName: "Nom sur la pancarte",
      waPickup: "Départ",
      waDropoff: "Destination / Visite",
      waDateTime: "Date et heure",
      waAt: "à",
      waVehicle: "Véhicule / Passagers",
      waLuggage: "Bagages",
      waFlight: "Numéro de vol",
      waClosing: "Merci de confirmer la disponibilité et le tarif fixe !",
      waDefaultLoc: "Hurghada",
      waTbc: "À confirmer",
      waFlexible: "Flexible",
    },
  };

  const T = LOCALE_STRINGS[PAGE_LANG] || LOCALE_STRINGS.en;

  const serviceTabs = document.querySelectorAll(".service-tab");
  const serviceTypeInput = document.getElementById("serviceType");
  const airportDirectionInput = document.getElementById("airportDirection");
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
    airport: {
      isAirport: true,
      label: T.airportService,
    },
    hotel: {
      isAirport: false,
      label: T.hotelService,
      pickupLabel: T.hotelPickupLabel,
      dropoffLabel: T.hotelDropoffLabel,
      pickupPlaceholder: T.hotelPickupPlaceholder,
      dropoffPlaceholder: T.hotelDropoffPlaceholder,
    },
    tour: {
      isAirport: false,
      label: T.tourService,
      pickupLabel: T.tourPickupLabel,
      dropoffLabel: T.tourDropoffLabel,
      pickupPlaceholder: T.tourPickupPlaceholder,
      dropoffPlaceholder: T.tourDropoffPlaceholder,
    },
  };

  let activeServiceKey = "airport";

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

    if (shouldSwapExisting && prevDir !== normalized && pickupInput && dropoffInput) {
      const oldPickup = pickupInput.value;
      const oldDropoff = dropoffInput.value;
      pickupInput.value = oldDropoff;
      dropoffInput.value = oldPickup;
    }

    if (normalized === "from") {
      if (pickupLabel) pickupLabel.textContent = T.fromPickupLabel;
      if (dropoffLabel) dropoffLabel.textContent = T.fromDropoffLabel;
      if (pickupInput) {
        pickupInput.placeholder = T.airportName;
        if (!pickupInput.value || pickupInput.value === T.airportName) {
          pickupInput.value = T.airportName;
        }
      }
      if (dropoffInput) {
        dropoffInput.placeholder = T.hotelPlaceholder;
        if (dropoffInput.value === T.airportName) {
          dropoffInput.value = "";
        }
      }
    } else {
      if (pickupLabel) pickupLabel.textContent = T.toPickupLabel;
      if (dropoffLabel) dropoffLabel.textContent = T.toDropoffLabel;
      if (pickupInput) {
        pickupInput.placeholder = T.hotelPlaceholder;
        if (pickupInput.value === T.airportName) {
          pickupInput.value = "";
        }
      }
      if (dropoffInput) {
        dropoffInput.placeholder = T.airportName;
        if (!dropoffInput.value || dropoffInput.value === T.airportName) {
          dropoffInput.value = T.airportName;
        }
      }
    }

    if (signNameLabel) signNameLabel.textContent = T.signLabel;
    if (signNameInput) signNameInput.placeholder = T.signPlaceholder;
  }

  function applyServiceTab(serviceKey) {
    const cfg = SERVICE_CONFIG[serviceKey];
    if (!cfg) return;
    activeServiceKey = serviceKey;

    serviceTabs.forEach((tab) => {
      const active = tab.dataset.serviceKey === serviceKey;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    if (serviceTypeInput) serviceTypeInput.value = cfg.label;

    const isAirport = Boolean(cfg.isAirport);

    if (swapAirportBtn) swapAirportBtn.classList.toggle("is-hidden", !isAirport);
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
        if (pickupInput.value === T.airportName) pickupInput.value = "";
      }
      if (dropoffInput) {
        dropoffInput.placeholder = cfg.dropoffPlaceholder;
        if (dropoffInput.value === T.airportName) dropoffInput.value = "";
      }
    }
  }

  serviceTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      applyServiceTab(tab.dataset.serviceKey || "airport");
    });
  });

  if (swapAirportBtn) {
    swapAirportBtn.addEventListener("click", () => {
      const currentDir = airportDirectionInput ? airportDirectionInput.value : "from";
      applyAirportDirection(currentDir === "from" ? "to" : "from", true);
    });
  }

  // Build formatted WhatsApp booking message on submit
  if (bookingForm) {
    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const isAirport = activeServiceKey === "airport";
      const service = (serviceTypeInput && serviceTypeInput.value) || T.airportService;
      const airportDir =
        airportDirectionInput && airportDirectionInput.value === "to"
          ? T.dirToText
          : T.dirFromText;
      const pickup = (pickupInput && pickupInput.value.trim()) || T.waDefaultLoc;
      const dropoff = (dropoffInput && dropoffInput.value.trim()) || T.waTbc;
      const date = (dateInput && dateInput.value) || T.waFlexible;
      const time = (timeInput && timeInput.value) || T.waFlexible;
      const passengers =
        (passengersInput && passengersInput.value) || T.defaultVehicle;

      const lines = [
        T.waGreeting,
        "",
        `${T.waService}: ${isAirport ? `${service} (${airportDir})` : service}`,
      ];

      if (isAirport && signNameInput && signNameInput.value.trim()) {
        lines.push(`${T.waSignName}: ${signNameInput.value.trim()}`);
      }

      lines.push(`${T.waPickup}: ${pickup}`);
      lines.push(`${T.waDropoff}: ${dropoff}`);
      lines.push(`${T.waDateTime}: ${date} ${T.waAt} ${time}`);
      lines.push(`${T.waVehicle}: ${passengers}`);

      if (isAirport) {
        const luggage = (luggageInput && luggageInput.value) || T.defaultLuggage;
        lines.push(`${T.waLuggage}: ${luggage}`);
        if (flightInput && flightInput.value.trim()) {
          lines.push(`${T.waFlight}: ${flightInput.value.trim()}`);
        }
      }

      lines.push("", T.waClosing);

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
