/**
 * ============================================================================
 * EL-GEORGE CONTRACTORS — VANILLA JAVASCRIPT ENGINE & ACCESSIBILITY
 * ============================================================================
 * Clean, modular Vanilla ES6+ without external dependencies.
 * WCAG 2.1 Level AA compliant.
 * Features:
 * - Dynamic Glassmorphic Sticky Header
 * - Accessible Mobile Drawer Navigation with Focus Trap & Body Lock
 * - Viewport Resize Engine with Breakpoint-Aware Drawer Auto-Close
 * - WAI-ARIA Dynamic FAQ Accordion with Text-Clip Prevention & Keyboard Controls
 * - Interactive Project Scope Estimator & Real-Time WhatsApp Message Generator
 * - Filterable Portfolio Showcase with WAI-ARIA States
 * - District Locator Card Synchronization
 * - Accessible Consultation Booking Form Validation
 * - Dynamic Offset Smooth Navigation
 * ============================================================================
 */

"use strict";

document.addEventListener("DOMContentLoaded", () => {

  // ── 1. GLOBAL CONFIGURATION & CONSTANTS ─────────────────────────────────
  const CONFIG = {
    WHATSAPP_NUMBER: "2348168825118",
    MOBILE_BREAKPOINT: 1180,
    HEADER_OFFSET: 86,
    SCROLL_THRESHOLD: 30
  };

  let previouslyFocusedElement = null;

  // ── 2. STICKY GLASSMORPHIC HEADER OBSERVER ──────────────────────────────
  const siteHeader = document.getElementById("siteHeader");

  const getHeaderHeight = () => {
    if (!siteHeader) return CONFIG.HEADER_OFFSET;
    return siteHeader.getBoundingClientRect().height || siteHeader.offsetHeight || CONFIG.HEADER_OFFSET;
  };

  if (siteHeader) {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (window.scrollY > CONFIG.SCROLL_THRESHOLD) {
            siteHeader.classList.add("scrolled");
          } else {
            siteHeader.classList.remove("scrolled");
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); // Initial check
  }

  // ── 3. ACCESSIBLE MOBILE DRAWER NAVIGATION ──────────────────────────────
  const mobileToggle = document.getElementById("mobileToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const mobileDrawerClose = document.getElementById("mobileDrawerClose");
  const drawerBackdrop = document.getElementById("drawerBackdrop");
  const drawerLinks = document.querySelectorAll(".mobile-nav-link, .mobile-drawer .btn");

  const getDrawerFocusableElements = () => {
    if (!mobileDrawer) return [];
    return Array.from(
      mobileDrawer.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => !el.hasAttribute("disabled") && el.offsetParent !== null);
  };

  const openDrawer = () => {
    if (!mobileToggle || !mobileDrawer || !drawerBackdrop) return;
    
    previouslyFocusedElement = document.activeElement;
    
    mobileToggle.setAttribute("aria-expanded", "true");
    mobileDrawer.setAttribute("aria-hidden", "false");
    mobileDrawer.classList.add("is-open");
    drawerBackdrop.classList.add("is-open");
    document.body.style.overflow = "hidden";

    // Shift focus into drawer for screen readers & keyboard users
    window.setTimeout(() => {
      const focusable = getDrawerFocusableElements();
      if (mobileDrawerClose) {
        mobileDrawerClose.focus();
      } else if (focusable.length > 0) {
        focusable[0].focus();
      }
    }, 50);
  };

  const closeDrawer = () => {
    if (!mobileToggle || !mobileDrawer || !drawerBackdrop) return;

    mobileToggle.setAttribute("aria-expanded", "false");
    mobileDrawer.setAttribute("aria-hidden", "true");
    mobileDrawer.classList.remove("is-open");
    drawerBackdrop.classList.remove("is-open");
    document.body.style.overflow = "";

    // Return focus to toggle or previously active element
    if (previouslyFocusedElement && typeof previouslyFocusedElement.focus === "function") {
      previouslyFocusedElement.focus();
    } else if (mobileToggle) {
      mobileToggle.focus();
    }
  };

  if (mobileToggle && mobileDrawer && drawerBackdrop) {
    mobileDrawer.setAttribute("aria-hidden", "true");

    mobileToggle.addEventListener("click", () => {
      const isOpen = mobileToggle.getAttribute("aria-expanded") === "true";
      if (isOpen) {
        closeDrawer();
      } else {
        openDrawer();
      }
    });

    if (mobileDrawerClose) {
      mobileDrawerClose.addEventListener("click", closeDrawer);
    }

    drawerBackdrop.addEventListener("click", closeDrawer);

    drawerLinks.forEach((link) => {
      link.addEventListener("click", closeDrawer);
    });

    // Close on Escape key press
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && mobileDrawer.classList.contains("is-open")) {
        closeDrawer();
      }
    });

    // Keyboard Focus Trap within Mobile Drawer
    mobileDrawer.addEventListener("keydown", (e) => {
      if (e.key !== "Tab" || !mobileDrawer.classList.contains("is-open")) return;

      const focusable = getDrawerFocusableElements();
      if (focusable.length === 0) return;

      const firstElement = focusable[0];
      const lastElement = focusable[focusable.length - 1];

      if (e.shiftKey) {
        // Shift + Tab: moving backwards
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      } else {
        // Tab: moving forwards
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    });
  }

  // ── 4. VIEWPORT RESIZE ENGINE & DYNAMIC RECALCULATIONS ───────────────────
  let resizeTimeout = null;

  const handleViewportResize = () => {
    // 1. Auto-close mobile drawer above mobile breakpoint
    if (window.innerWidth > CONFIG.MOBILE_BREAKPOINT) {
      if (mobileDrawer && mobileDrawer.classList.contains("is-open")) {
        closeDrawer();
      }
    }

    // 2. Smoothly recalculate height of open FAQ accordion panels (prevent text clipping)
    recalculateActiveFAQHeights();
  };

  window.addEventListener("resize", () => {
    if (resizeTimeout) clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(handleViewportResize, 100);
  }, { passive: true });

  // ── 5. FILTERABLE PORTFOLIO SHOWCASE (WAI-ARIA READY) ───────────────────
  const filterBtns = document.querySelectorAll(".filter-btn");
  const portfolioCards = document.querySelectorAll(".portfolio-card");

  if (filterBtns.length > 0 && portfolioCards.length > 0) {
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        // Update active filter button and aria-pressed state
        filterBtns.forEach((b) => {
          b.classList.remove("active");
          b.setAttribute("aria-pressed", "false");
        });

        btn.classList.add("active");
        btn.setAttribute("aria-pressed", "true");

        const targetFilter = btn.getAttribute("data-filter");

        portfolioCards.forEach((card) => {
          const cardCategory = card.getAttribute("data-category");
          if (targetFilter === "all" || cardCategory === targetFilter) {
            card.classList.remove("is-hidden");
          } else {
            card.classList.add("is-hidden");
          }
        });
      });
    });
  }

  // ── 6. INTERACTIVE PROJECT ESTIMATOR & WHATSAPP GENERATOR ───────────────
  const estimatorDistrict = document.getElementById("estimatorDistrict");
  const estimatorType = document.getElementById("estimatorType");
  const scopeInputs = document.querySelectorAll("input[name='projectScope']");
  const outTimeline = document.getElementById("outTimeline");
  const outDeliverables = document.getElementById("outDeliverables");
  const outSupervision = document.getElementById("outSupervision");
  const outFCDA = document.getElementById("outFCDA");
  const estimatorWhatsAppBtn = document.getElementById("estimatorWhatsAppBtn");
  const estimatorOutputPanel = document.querySelector(".estimator-output-panel");

  const updateEstimator = () => {
    if (!estimatorDistrict || !estimatorType || !estimatorWhatsAppBtn) return;

    const district = estimatorDistrict.value || "Guzape";
    const type = estimatorType.value || "luxury-residential";
    let selectedScope = "medium";
    
    scopeInputs.forEach((input) => {
      if (input.checked) selectedScope = input.value;
    });

    let timeline = "10 - 14 Months";
    let deliverables = "Full 3D Architecture + Ground-Up Build + Master Joinery";
    let supervision = "Daniel George Direct Milestone Oversight";
    let fcdaStatus = "Integrated FCDA Vetting & Stage Sign-offs";

    if (type === "architectural-design") {
      timeline = selectedScope === "compact" ? "3 - 5 Weeks" : selectedScope === "large" ? "6 - 10 Weeks" : "4 - 7 Weeks";
      deliverables = "FCDA Architectural Blueprint Set + 4K Walkthrough + BOQ";
      supervision = "Lead Architectural Team + Daniel George Review";
      fcdaStatus = "Complete Submission Package Ready";
    } else if (type === "luxury-renovation") {
      timeline = selectedScope === "compact" ? "2 - 4 Months" : selectedScope === "large" ? "5 - 8 Months" : "3 - 6 Months";
      deliverables = "Structural Demolition + MEP Overhaul + Modern Facade + Joinery";
      supervision = "Daily Site Log + Weekly Drone/Photo Dossier";
      fcdaStatus = "Structural Modification Clearance";
    } else if (type === "bespoke-finishing") {
      timeline = selectedScope === "compact" ? "4 - 8 Weeks" : selectedScope === "large" ? "3 - 5 Months" : "8 - 12 Weeks";
      deliverables = "Shadowline POP + Spanish Porcelain + Custom Marine Plywood Joinery";
      supervision = "Master Finish Artisan Direct Vetting";
      fcdaStatus = "N/A (Interior Scope)";
    } else if (type === "commercial-fitout") {
      timeline = selectedScope === "compact" ? "60 - 90 Days" : selectedScope === "large" ? "4 - 7 Months" : "90 - 120 Days";
      deliverables = "Acoustic Partitioning + VRF HVAC + Executive Joinery + Smart Access";
      supervision = "Dual-Shift Site Management";
      fcdaStatus = "Commercial Fire & Development Compliance";
    } else {
      // Ground-up luxury residential
      timeline = selectedScope === "compact" ? "7 - 10 Months" : selectedScope === "large" ? "14 - 18 Months" : "10 - 14 Months";
      if (district === "Bwari") {
        deliverables = "Topographical Earthworks + Ground-Up Build + Deep Well & Civil Works";
      } else if (district === "Gwarinpa") {
        deliverables = "High-Density Luxury Build / Turnkey Duplex + Master Joinery";
      } else if (district === "All-FCT") {
        deliverables = "Complete FCT Mobilization + Turnkey Ground-Up Build + Master Joinery";
      } else {
        deliverables = "Full 3D Architecture + Ground-Up Build + Master Joinery";
      }
      supervision = "Daniel George Direct Milestone Oversight";
      fcdaStatus = "Integrated FCDA Vetting & Stage Sign-offs";
    }

    if (outTimeline) outTimeline.textContent = timeline;
    if (outDeliverables) outDeliverables.textContent = deliverables;
    if (outSupervision) outSupervision.textContent = supervision;
    if (outFCDA) outFCDA.textContent = fcdaStatus;

    // Visual feedback micro-pulse
    if (estimatorOutputPanel) {
      estimatorOutputPanel.classList.remove("is-updating");
      void estimatorOutputPanel.offsetWidth;
      estimatorOutputPanel.classList.add("is-updating");
    }

    // Generate WhatsApp encoded URL
    const scopeLabel = selectedScope === "compact" ? "Compact / 3-4 Beds" : selectedScope === "large" ? "Estate / 7+ Beds / Mega-Structure" : "Luxury Mansion / 5-6 Beds";
    const typeLabel = estimatorType.options[estimatorType.selectedIndex]?.text || type;
    const districtLabel = estimatorDistrict.options[estimatorDistrict.selectedIndex]?.text || district;

    const message = `Hello Daniel George / EL-GEORGE Contractors,\n\nI just used your Abuja Project Configurator on your website:\n- Location: ${districtLabel}\n- Project Type: ${typeLabel}\n- Scale / Scope: ${scopeLabel}\n- Estimated Timeline: ${timeline}\n\nI would like to schedule a private consultation regarding this build.`;
    
    estimatorWhatsAppBtn.href = `https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  };

  if (estimatorDistrict && estimatorType) {
    estimatorDistrict.addEventListener("change", updateEstimator);
    estimatorType.addEventListener("change", updateEstimator);
    scopeInputs.forEach((input) => input.addEventListener("change", updateEstimator));
    updateEstimator(); // Initial calculation
  }

  // ── 7. ACCESSIBLE WAI-ARIA FAQ ACCORDION ─────────────────────────────────
  const faqItems = document.querySelectorAll(".faq-item");
  const faqTriggers = document.querySelectorAll(".faq-trigger");

  const recalculateActiveFAQHeights = () => {
    faqItems.forEach((item) => {
      if (item.classList.contains("is-active")) {
        const panel = item.querySelector(".faq-panel");
        if (panel) {
          panel.style.maxHeight = panel.scrollHeight + "px";
        }
      }
    });
  };

  // Initialize active item height on load
  recalculateActiveFAQHeights();

  faqItems.forEach((item, index) => {
    const trigger = item.querySelector(".faq-trigger");
    const panel = item.querySelector(".faq-panel");

    if (trigger && panel) {
      const triggerId = trigger.id || `faqTrigger_${index + 1}`;
      const panelId = panel.id || `faqPanel_${index + 1}`;
      
      trigger.id = triggerId;
      trigger.setAttribute("aria-controls", panelId);
      panel.id = panelId;
      panel.setAttribute("role", "region");
      panel.setAttribute("aria-labelledby", triggerId);

      trigger.addEventListener("click", () => {
        const isExpanded = trigger.getAttribute("aria-expanded") === "true";

        // Close other items
        faqItems.forEach((other) => {
          if (other !== item) {
            other.classList.remove("is-active");
            const otherTrigger = other.querySelector(".faq-trigger");
            const otherPanel = other.querySelector(".faq-panel");
            if (otherTrigger) otherTrigger.setAttribute("aria-expanded", "false");
            if (otherPanel) otherPanel.style.maxHeight = null;
          }
        });

        // Toggle current item
        if (isExpanded) {
          trigger.setAttribute("aria-expanded", "false");
          item.classList.remove("is-active");
          panel.style.maxHeight = null;
        } else {
          trigger.setAttribute("aria-expanded", "true");
          item.classList.add("is-active");
          panel.style.maxHeight = panel.scrollHeight + "px";
        }
      });
    }
  });

  // WAI-ARIA Keyboard Navigation for FAQ Accordions (Arrow keys, Home, End)
  if (faqTriggers.length > 0) {
    faqTriggers.forEach((trigger, idx) => {
      trigger.addEventListener("keydown", (e) => {
        let targetIndex = null;

        if (e.key === "ArrowDown") {
          e.preventDefault();
          targetIndex = (idx + 1) % faqTriggers.length;
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          targetIndex = (idx - 1 + faqTriggers.length) % faqTriggers.length;
        } else if (e.key === "Home") {
          e.preventDefault();
          targetIndex = 0;
        } else if (e.key === "End") {
          e.preventDefault();
          targetIndex = faqTriggers.length - 1;
        }

        if (targetIndex !== null && faqTriggers[targetIndex]) {
          faqTriggers[targetIndex].focus();
        }
      });
    });
  }

  // ── 8. DISTRICT LOCATOR CARD INTERACTION ────────────────────────────────
  const districtCards = document.querySelectorAll(".district-card");
  districtCards.forEach((card) => {
    card.addEventListener("click", () => {
      districtCards.forEach((c) => c.classList.remove("active"));
      card.classList.add("active");

      const districtName = card.getAttribute("data-district");
      if (estimatorDistrict && districtName) {
        estimatorDistrict.value = districtName;
        updateEstimator();
        
        const estimatorSec = document.getElementById("estimator");
        if (estimatorSec) {
          const headerOffset = getHeaderHeight();
          const elemPosition = estimatorSec.getBoundingClientRect().top;
          const offsetPosition = elemPosition + window.pageYOffset - headerOffset - 16;

          window.scrollTo({
            top: offsetPosition,
            behavior: "smooth"
          });
        }
      }
    });

    // Make district cards keyboard accessible (Enter / Space)
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        card.click();
      }
    });
  });

  // ── 9. CONSULTATION BOOKING FORM VALIDATION & WHATSAPP DISPATCH ─────────
  const bookingForm = document.getElementById("bookingForm");
  const formFeedback = document.getElementById("formFeedback");
  const submitBtn = document.getElementById("submitBookingBtn");

  if (bookingForm && formFeedback && submitBtn) {
    const requiredInputs = bookingForm.querySelectorAll("[required]");

    // Real-time validation feedback on blur and input
    requiredInputs.forEach((input) => {
      input.addEventListener("input", () => {
        if (input.checkValidity()) {
          input.classList.remove("input-error");
          input.removeAttribute("aria-invalid");
        }
      });

      input.addEventListener("blur", () => {
        if (!input.checkValidity()) {
          input.classList.add("input-error");
          input.setAttribute("aria-invalid", "true");
        } else {
          input.classList.remove("input-error");
          input.removeAttribute("aria-invalid");
        }
      });
    });

    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();

      if (!bookingForm.checkValidity()) {
        let firstInvalid = null;
        requiredInputs.forEach((input) => {
          if (!input.checkValidity()) {
            input.classList.add("input-error");
            input.setAttribute("aria-invalid", "true");
            if (!firstInvalid) firstInvalid = input;
          }
        });

        if (firstInvalid) {
          firstInvalid.focus();
        }

        formFeedback.className = "form-feedback error";
        formFeedback.innerHTML = "<strong>Please fill in all required fields marked with * correctly.</strong>";
        return;
      }

      const clientName = document.getElementById("clientName")?.value.trim() || "";
      const clientPhone = document.getElementById("clientPhone")?.value.trim() || "";
      const clientEmail = document.getElementById("clientEmail")?.value.trim() || "";
      const clientDistrict = document.getElementById("clientDistrict")?.value.trim() || "";
      const clientService = document.getElementById("clientService")?.value || "";
      const clientDetails = document.getElementById("clientDetails")?.value.trim() || "No additional notes provided.";

      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span>Connecting to Founder...</span>`;

      const whatsappText = `Hello Daniel George (EL-GEORGE Contractors),\n\nNew Project Consultation Inquiry:\n- Name: ${clientName}\n- Phone: ${clientPhone}\n- Email: ${clientEmail}\n- Abuja District: ${clientDistrict}\n- Service Needed: ${clientService}\n- Project Overview: ${clientDetails}\n\nPlease confirm consultation availability.`;
      const whatsappUrl = `https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappText)}`;

      setTimeout(() => {
        formFeedback.className = "form-feedback success";
        formFeedback.innerHTML = `<strong>Consultation Details Prepared!</strong> Redirecting to Daniel George on WhatsApp... If not redirected automatically, <a href="${whatsappUrl}" target="_blank" rel="noopener" style="color: var(--gold-w); text-decoration: underline; font-weight: 700;">Click Here to Message Now</a>.`;
        
        window.open(whatsappUrl, "_blank");
        
        bookingForm.reset();
        requiredInputs.forEach((input) => {
          input.classList.remove("input-error");
          input.removeAttribute("aria-invalid");
        });

        submitBtn.disabled = false;
        submitBtn.innerHTML = `<span>Send Consultation Request</span><svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>`;
      }, 600);
    });
  }

  // ── 10. SMOOTH SCROLLING WITH DYNAMIC FIXED HEADER OFFSET ────────────────
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      const targetId = this.getAttribute("href");
      if (!targetId || targetId === "#") return;

      const targetElem = document.querySelector(targetId);
      if (targetElem) {
        e.preventDefault();

        // If mobile drawer is open, close it first
        if (mobileDrawer && mobileDrawer.classList.contains("is-open")) {
          closeDrawer();
        }

        const headerOffset = getHeaderHeight();
        const elemPosition = targetElem.getBoundingClientRect().top;
        const offsetPosition = elemPosition + window.pageYOffset - headerOffset - 12;

        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth"
        });

        // Set focus to the target element for accessibility if applicable
        if (targetElem.tabIndex === -1 || targetElem.tagName === "SECTION" || targetElem.tagName === "MAIN") {
          targetElem.setAttribute("tabindex", "-1");
          targetElem.focus({ preventScroll: true });
        }
      }
    });
  });

});
