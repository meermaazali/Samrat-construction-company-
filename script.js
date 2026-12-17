(function () {
  "use strict";

  var CONFIG = window.SITE_CONFIG || {};

  function cleanDigits(value) {
    return String(value || "").replace(/\D/g, "");
  }

  function formatWhatsAppDigits(raw) {
    var digits = cleanDigits(raw);
    if (!digits) return "";
    if (digits.length === 10) return "91" + digits;
    return digits;
  }

  function formatTelHref(raw) {
    var cleaned = String(raw || "").replace(/[^\d+]/g, "");
    return cleaned ? "tel:" + cleaned : "";
  }

  function extractYouTubeId(url) {
    if (!url || typeof url !== "string") return "";
    var trimmed = url.trim();
    if (!trimmed) return "";
    var patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/,
      /[?&]v=([A-Za-z0-9_-]{11})/
    ];
    for (var i = 0; i < patterns.length; i++) {
      var match = trimmed.match(patterns[i]);
      if (match && match[1]) return match[1];
    }
    return "";
  }

  function stripSlashDash(priceText) {
    return String(priceText || "").replace(/\/-$/, "");
  }

  function populateConfigBindings() {
    var price100 = CONFIG.price100SqYd || "₹2,95,000/-";
    var price200 = CONFIG.price200SqYd || "₹4,95,000/-";

    document.querySelectorAll('[data-config-price="100"]').forEach(function (el) {
      el.textContent = price100;
    });
    document.querySelectorAll('[data-config-price="200"]').forEach(function (el) {
      el.textContent = price200;
    });
    document.querySelectorAll('[data-config-price-clean="100"]').forEach(function (el) {
      el.textContent = stripSlashDash(price100);
    });
    document.querySelectorAll('[data-config-price-clean="200"]').forEach(function (el) {
      el.textContent = stripSlashDash(price200);
    });

    // Coming soon banner toggle
    var comingSoonBanner = document.querySelector("[data-coming-soon]");
    if (comingSoonBanner) {
      if (CONFIG.showComingSoon === false) {
        comingSoonBanner.classList.add("is-hidden");
      } else {
        comingSoonBanner.classList.remove("is-hidden");
      }
    }

    // Phone buttons in navbar & mobile drawer
    var phone = (CONFIG.phoneNumber || "").trim();
    var phoneHref = formatTelHref(phone);
    document.querySelectorAll("[data-phone-link]").forEach(function (el) {
      if (!phone) {
        el.classList.add("is-hidden");
      } else {
        el.classList.remove("is-hidden");
        el.setAttribute("href", phoneHref);
        var label = el.querySelector("[data-phone-text]");
        if (label) label.textContent = phone;
      }
    });

    // Floating WhatsApp button (and contact WhatsApp buttons)
    var waDigits = formatWhatsAppDigits(CONFIG.whatsappNumber);
    var defaultWaMsg = encodeURIComponent(
      CONFIG.whatsappGreeting ||
        "Hello Samrat Constructions, I would like details about Samrat's Monterra Hills in Kodangal, Vikarabad."
    );
    document.querySelectorAll("[data-whatsapp-link]").forEach(function (el) {
      if (!waDigits) {
        el.classList.add("is-hidden");
      } else {
        el.classList.remove("is-hidden");
        el.setAttribute("href", "https://wa.me/" + waDigits + "?text=" + defaultWaMsg);
      }
    });

    // Contact page dynamic details
    var address = (CONFIG.address || "").trim();
    var email = (CONFIG.email || "").trim();

    var contactAddressEl = document.querySelector("[data-contact-address]");
    if (contactAddressEl) {
      contactAddressEl.textContent = address || (CONFIG.projectLocation || "Kodangal, Vikarabad");
    }

    var contactPhoneRow = document.querySelector("[data-contact-phone-row]");
    var contactPhoneValue = document.querySelector("[data-contact-phone-value]");
    if (contactPhoneRow && contactPhoneValue) {
      if (!phone) {
        contactPhoneRow.classList.add("is-hidden");
      } else {
        contactPhoneRow.classList.remove("is-hidden");
        contactPhoneValue.textContent = phone;
      }
    }

    var contactEmailRow = document.querySelector("[data-contact-email-row]");
    var contactEmailValue = document.querySelector("[data-contact-email-value]");
    if (contactEmailRow && contactEmailValue) {
      if (!email) {
        contactEmailRow.classList.add("is-hidden");
      } else {
        contactEmailRow.classList.remove("is-hidden");
        contactEmailValue.textContent = email;
        contactEmailValue.setAttribute("href", "mailto:" + email);
      }
    }

    var contactEmptyNote = document.querySelector("[data-contact-empty-note]");
    if (contactEmptyNote) {
      if (!phone && !waDigits && !email) {
        contactEmptyNote.classList.remove("is-hidden");
      } else {
        contactEmptyNote.classList.add("is-hidden");
      }
    }

    // Location map embed
    var mapContainer = document.getElementById("map-container");
    var mapUrl = (CONFIG.mapEmbedUrl || "").trim();
    if (mapContainer && mapUrl) {
      mapContainer.innerHTML = "";
      var iframe = document.createElement("iframe");
      iframe.src = mapUrl;
      iframe.title = "Samrat's Monterra Hills Location Map";
      iframe.loading = "lazy";
      iframe.referrerPolicy = "no-referrer-when-downgrade";
      iframe.allowFullscreen = true;
      mapContainer.appendChild(iframe);
    }
  }

  function setupNavigation() {
    var hamburger = document.getElementById("nav-hamburger");
    var mobilePanel = document.getElementById("mobile-nav-panel");
    if (!hamburger || !mobilePanel) return;

    function closeMenu() {
      mobilePanel.classList.remove("open");
      hamburger.setAttribute("aria-expanded", "false");
    }

    hamburger.addEventListener("click", function () {
      var isOpen = mobilePanel.classList.toggle("open");
      hamburger.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    mobilePanel.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 920) closeMenu();
    });
  }

  function validateIndianPhone(raw) {
    var digits = cleanDigits(raw);
    if (digits.length === 12 && digits.indexOf("91") === 0) {
      digits = digits.slice(2);
    } else if (digits.length === 11 && digits.indexOf("0") === 0) {
      digits = digits.slice(1);
    }
    return /^[6-9]\d{9}$/.test(digits) ? digits : "";
  }

  function sendLeadToSheet(payload) {
    var sheetUrl = (CONFIG.sheetUrl || "").trim();
    if (!sheetUrl) return;
    try {
      var body = new URLSearchParams({
        name: payload.name,
        phone: payload.phone,
        mandal: payload.mandal,
        area: payload.area,
        interest: payload.interest
      }).toString();

      fetch(sheetUrl, {
        method: "POST",
        mode: "no-cors",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"
        },
        body: body
      }).catch(function () {
        // Ignore network errors in no-cors mode
      });
    } catch (err) {
      // Fail silently
    }
  }

  function sendLeadToNetlify(payload) {
    try {
      if (window.location.hostname.indexOf("netlify") === -1) return;
      var netlifyForm = document.querySelector('form[name="enquiry"][data-netlify="true"]');
      if (!netlifyForm) return;
      var body = new URLSearchParams({
        "form-name": "enquiry",
        "bot-field": "",
        name: payload.name,
        phone: payload.phone,
        mandal: payload.mandal,
        area: payload.area,
        interest: payload.interest
      }).toString();

      fetch("/", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: body
      }).catch(function () {
        // Ignore if Netlify Forms is inactive
      });
    } catch (err) {
      // Fail silently
    }
  }

  function sendLeadToEmail(payload) {
    var accessKey = (CONFIG.web3formsKey || "").trim();
    if (!accessKey) return;
    try {
      fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          access_key: accessKey,
          subject: "New Plot Enquiry: " + payload.name + " (" + payload.interest + ")",
          from_name: "Samrat's Monterra Hills Website",
          name: payload.name,
          phone: payload.phone,
          mandal: payload.mandal,
          area: payload.area,
          interested_in: payload.interest
        })
      }).catch(function () {
        // Ignore transient network errors
      });
    } catch (err) {
      // Fail silently
    }
  }

  function isDirectVideoUrl(url) {
    return /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(String(url || "").trim());
  }

  function setupEnquiryFlow() {
    var form = document.getElementById("plot-enquiry-form");
    if (!form) return;

    var nameInput = document.getElementById("enquiry-name");
    var phoneInput = document.getElementById("enquiry-phone");
    var mandalInput = document.getElementById("enquiry-mandal");
    var areaInput = document.getElementById("enquiry-area");
    var errorBox = document.getElementById("form-error");
    var optionsView = document.getElementById("options-view");
    var greetingHeading = document.getElementById("options-greeting-name");
    var editBtn = document.getElementById("edit-details-btn");

    // Overlay elements
    var overlay = document.getElementById("video-overlay");
    var overlayCloseBtn = document.getElementById("overlay-close-btn");
    var overlayChooseAnotherBtn = document.getElementById("overlay-choose-another-btn");
    var overlayTitle = document.getElementById("overlay-title");
    var overlayVideoBox = document.getElementById("overlay-video-box");
    var overlayWatchRow = document.getElementById("overlay-watch-row");
    var overlayWatchBtn = document.getElementById("overlay-watch-btn");
    var overlayCompany = document.getElementById("overlay-company");
    var overlayAddress = document.getElementById("overlay-address");
    var overlayPhone = document.getElementById("overlay-phone");
    var overlayCallBtn = document.getElementById("overlay-call-btn");
    var overlayWhatsappBtn = document.getElementById("overlay-whatsapp-btn");

    var currentLead = null;

    function showError(msg) {
      if (!errorBox) return;
      errorBox.textContent = msg;
      errorBox.classList.add("visible");
    }

    function clearError() {
      if (!errorBox) return;
      errorBox.textContent = "";
      errorBox.classList.remove("visible");
    }

    [nameInput, phoneInput, mandalInput, areaInput].forEach(function (inp) {
      if (inp) {
        inp.addEventListener("input", clearError);
      }
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      clearError();

      var name = (nameInput.value || "").trim();
      var rawPhone = (phoneInput.value || "").trim();
      var mandal = (mandalInput.value || "").trim();
      var area = (areaInput.value || "").trim();

      if (!name || !rawPhone || !mandal || !area) {
        showError("Please fill in all fields: Full Name, Phone Number, Mandal, and Area.");
        return;
      }

      if (name.length < 2) {
        showError("Please enter your full name (at least 2 characters).");
        nameInput.focus();
        return;
      }

      var validPhone = validateIndianPhone(rawPhone);
      if (!validPhone) {
        showError("Please enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.");
        phoneInput.focus();
        return;
      }

      currentLead = {
        name: name,
        phone: validPhone,
        mandal: mandal,
        area: area
      };

      var initialPayload = {
        name: currentLead.name,
        phone: currentLead.phone,
        mandal: currentLead.mandal,
        area: currentLead.area,
        interest: "Submitted form (option not chosen yet)"
      };

      sendLeadToSheet(initialPayload);
      sendLeadToNetlify(initialPayload);
      sendLeadToEmail(initialPayload);

      if (greetingHeading) {
        greetingHeading.textContent = "Welcome, " + currentLead.name + "!";
      }

      form.classList.add("is-hidden");
      if (optionsView) {
        optionsView.classList.add("active");
      }
    });

    if (editBtn) {
      editBtn.addEventListener("click", function () {
        if (optionsView) optionsView.classList.remove("active");
        form.classList.remove("is-hidden");
      });
    }

    function openOptionOverlay(optionKey, optionLabel) {
      if (!overlay || !currentLead) return;

      var choicePayload = {
        name: currentLead.name,
        phone: currentLead.phone,
        mandal: currentLead.mandal,
        area: currentLead.area,
        interest: optionLabel
      };

      sendLeadToSheet(choicePayload);
      sendLeadToNetlify(choicePayload);
      sendLeadToEmail(choicePayload);

      if (overlayTitle) {
        overlayTitle.textContent = optionLabel;
      }

      // Render site video (MP4 or YouTube) or coming soon placeholder
      var videos = CONFIG.videos || {};
      var videoUrl = (videos[optionKey] || "").trim();
      var ytId = extractYouTubeId(videoUrl);

      if (overlayVideoBox) {
        if (isDirectVideoUrl(videoUrl)) {
          var posterAttr =
            optionKey === "phase1"
              ? ' poster="images/phase1-poster.jpg"'
              : optionKey === "phase2"
              ? ' poster="images/phase2-poster.jpg"'
              : "";
          overlayVideoBox.innerHTML =
            '<div class="video-aspect">' +
            '<video controls playsinline preload="metadata" autoplay' +
            posterAttr +
            '>' +
            '<source src="' +
            videoUrl.replace(/"/g, "&quot;") +
            '" type="video/mp4">' +
            "Your browser does not support HTML5 video playback." +
            "</video>" +
            "</div>";
          if (overlayWatchRow && overlayWatchBtn) {
            overlayWatchRow.classList.remove("is-hidden");
            overlayWatchBtn.setAttribute("href", videoUrl);
          }
        } else if (ytId) {
          overlayVideoBox.innerHTML =
            '<div class="video-aspect">' +
            '<iframe src="https://www.youtube.com/embed/' +
            ytId +
            '?rel=0" title="' +
            optionLabel.replace(/"/g, "&quot;") +
            '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>' +
            "</div>";
          if (overlayWatchRow && overlayWatchBtn) {
            overlayWatchRow.classList.remove("is-hidden");
            overlayWatchBtn.setAttribute("href", videoUrl);
          }
        } else {
          overlayVideoBox.innerHTML =
            '<div class="video-coming-soon">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
            '<rect x="2" y="4" width="20" height="16" rx="4"></rect>' +
            '<polygon points="10 9 16 12 10 15 10 9" fill="currentColor"></polygon>' +
            "</svg>" +
            "<p>Site video coming soon</p>" +
            "</div>";
          if (overlayWatchRow) {
            overlayWatchRow.classList.add("is-hidden");
          }
        }
      }

      // Populate contact box inside overlay
      var company = CONFIG.companyName || "Samrat Constructions";
      var project = CONFIG.projectName || "Samrat's Monterra Hills";
      var location = CONFIG.projectLocation || "Kodangal, Vikarabad";
      if (overlayCompany) {
        overlayCompany.textContent = company + " — " + project + " (" + location + ")";
      }

      var address = (CONFIG.address || "").trim();
      if (overlayAddress) {
        if (address) {
          overlayAddress.textContent = "Address: " + address;
          overlayAddress.classList.remove("is-hidden");
        } else {
          overlayAddress.classList.add("is-hidden");
        }
      }

      var phone = (CONFIG.phoneNumber || "").trim();
      if (overlayPhone && overlayCallBtn) {
        if (phone) {
          overlayPhone.textContent = "Phone: " + phone;
          overlayPhone.classList.remove("is-hidden");
          overlayCallBtn.setAttribute("href", formatTelHref(phone));
          overlayCallBtn.classList.remove("is-hidden");
        } else {
          overlayPhone.classList.add("is-hidden");
          overlayCallBtn.classList.add("is-hidden");
        }
      }

      var waDigits = formatWhatsAppDigits(CONFIG.whatsappNumber);
      if (overlayWhatsappBtn) {
        if (waDigits) {
          var waText =
            "Hello " +
            company +
            ", my details for " +
            project +
            ":\n" +
            "Name: " +
            currentLead.name +
            "\nPhone: " +
            currentLead.phone +
            "\nMandal: " +
            currentLead.mandal +
            "\nArea: " +
            currentLead.area +
            "\nInterested In: " +
            optionLabel;
          overlayWhatsappBtn.setAttribute(
            "href",
            "https://wa.me/" + waDigits + "?text=" + encodeURIComponent(waText)
          );
          overlayWhatsappBtn.classList.remove("is-hidden");
        } else {
          overlayWhatsappBtn.classList.add("is-hidden");
        }
      }

      overlay.classList.add("open");
      overlay.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }

    function closeOptionOverlay() {
      if (!overlay) return;
      if (overlayVideoBox) {
        var activeVideo = overlayVideoBox.querySelector("video");
        if (activeVideo) {
          activeVideo.pause();
          activeVideo.removeAttribute("src");
          activeVideo.load();
        }
        overlayVideoBox.innerHTML = "";
      }
      overlay.classList.remove("open");
      overlay.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }

    document.querySelectorAll("[data-option-key]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var key = btn.getAttribute("data-option-key");
        var label = btn.textContent.replace(/\s+/g, " ").trim();
        openOptionOverlay(key, label);
      });
    });

    if (overlayCloseBtn) overlayCloseBtn.addEventListener("click", closeOptionOverlay);
    if (overlayChooseAnotherBtn) overlayChooseAnotherBtn.addEventListener("click", closeOptionOverlay);
    if (overlay) {
      overlay.addEventListener("click", function (e) {
        if (e.target === overlay) closeOptionOverlay();
      });
    }
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && overlay && overlay.classList.contains("open")) {
        closeOptionOverlay();
      }
    });
  }

  function setupGalleryLightbox() {
    var cards = Array.prototype.slice.call(document.querySelectorAll("[data-gallery-item]"));
    var modal = document.getElementById("gallery-lightbox");
    if (!cards.length || !modal) return;

    var imgEl = document.getElementById("lightbox-img");
    var titleEl = document.getElementById("lightbox-title");
    var closeBtn = document.getElementById("lightbox-close");
    var prevBtn = document.getElementById("lightbox-prev");
    var nextBtn = document.getElementById("lightbox-next");
    var currentIndex = 0;

    function showSlide(index) {
      currentIndex = (index + cards.length) % cards.length;
      var card = cards[currentIndex];
      var src = card.getAttribute("data-src");
      var title = card.getAttribute("data-title") || "";
      if (imgEl && src) {
        imgEl.src = src;
        imgEl.alt = title;
      }
      if (titleEl) titleEl.textContent = title;
    }

    function openLightbox(index) {
      showSlide(index);
      modal.classList.add("open");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }

    function closeLightbox() {
      modal.classList.remove("open");
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }

    cards.forEach(function (card, idx) {
      card.addEventListener("click", function () {
        openLightbox(idx);
      });
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(idx);
        }
      });
    });

    if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
    if (prevBtn) prevBtn.addEventListener("click", function () { showSlide(currentIndex - 1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { showSlide(currentIndex + 1); });

    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeLightbox();
    });

    document.addEventListener("keydown", function (e) {
      if (!modal.classList.contains("open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showSlide(currentIndex - 1);
      if (e.key === "ArrowRight") showSlide(currentIndex + 1);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    populateConfigBindings();
    setupNavigation();
    setupEnquiryFlow();
    setupGalleryLightbox();
  });
})();
