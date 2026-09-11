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

  // ── 6. ACCESSIBLE WAI-ARIA PROJECT DOSSIER TAB ENGINE ────────────────────
  const dossierContainer = document.getElementById("activeBuildsDossier");

  if (dossierContainer) {
    // Event delegation on container for tab clicks
    dossierContainer.addEventListener("click", (e) => {
      const tab = e.target.closest('[role="tab"]');
      if (!tab) return;

      const card = tab.closest(".dossier-card");
      if (!card) return;

      const tablist = tab.closest('[role="tablist"]');
      if (!tablist) return;

      const targetPanelId = tab.getAttribute("aria-controls");
      if (!targetPanelId) return;

      const tabs = tablist.querySelectorAll('[role="tab"]');
      const panels = card.querySelectorAll('[role="tabpanel"]');

      // Deactivate all sibling tabs in this card
      tabs.forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
        t.setAttribute("tabindex", "-1");
      });

      // Hide all panels in this card
      panels.forEach((p) => {
        p.setAttribute("hidden", "");
        p.classList.remove("active");
      });

      // Activate clicked tab and target panel
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");
      tab.setAttribute("tabindex", "0");

      const targetPanel = document.getElementById(targetPanelId);
      if (targetPanel) {
        targetPanel.removeAttribute("hidden");
        targetPanel.classList.add("active");
      }
    });

    // Keyboard navigation (ArrowLeft, ArrowRight, Home, End)
    dossierContainer.addEventListener("keydown", (e) => {
      const currentTab = e.target.closest('[role="tab"]');
      if (!currentTab) return;

      const tablist = currentTab.closest('[role="tablist"]');
      if (!tablist) return;

      const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
      const currentIndex = tabs.indexOf(currentTab);
      if (currentIndex === -1) return;

      let nextIndex = null;

      if (e.key === "ArrowRight") {
        e.preventDefault();
        nextIndex = (currentIndex + 1) % tabs.length;
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
      } else if (e.key === "Home") {
        e.preventDefault();
        nextIndex = 0;
      } else if (e.key === "End") {
        e.preventDefault();
        nextIndex = tabs.length - 1;
      }

      if (nextIndex !== null && tabs[nextIndex]) {
        tabs[nextIndex].focus({ preventScroll: true });
        tabs[nextIndex].click();
      }
    });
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

  // ── 11. MILESTONE INSPECTION LIGHTBOX / AUDIT MODAL ENGINE ──────────────
  const MILESTONE_AUDIT_DATA = {
    guzape: {
      1: {
        title: "Stage 01: Topographical Survey & Earth Retaining Terraces",
        badge: "VERIFIED MILESTONE AUDIT • STAGE 01",
        specs: [
          { key: "Slope Gradient", val: "28° Natural Granite Incline" },
          { key: "Retaining Type", val: "Stepped RC Gravity Wall" },
          { key: "Concrete Grade", val: "C30/37 Sulphate-Resistant" },
          { key: "Laboratory Status", val: "FCDA Materials Lab Certified" }
        ],
        log: "Total station survey completed with 10mm topographical contour resolution. Heavy hydraulic breakers excavated 420m³ of granite bedrock to engineer three stable stepped platforms. Mass concrete retaining wall footings cast with 20mm aggregate and drainage weep-holes at 1.5m intervals to prevent hydrostatic pressure buildup.",
        signoff: "Verified by Daniel George (Lead Structural & Turnkey Director)",
        inquiryText: "Hello Daniel George, I am reviewing your verified Guzape Stage 01 audit (Topographical Survey & Earth Retaining Terraces) and would like to discuss engineering a hillside plot.",
        svg: `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
          <rect width="100%" height="100%" fill="#050d1d"/>
          <!-- CAD Blueprint Grid -->
          <defs>
            <pattern id="cadGrid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(212, 160, 23, 0.08)" stroke-width="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#cadGrid)"/>
          <!-- Title & Reference Coordinates -->
          <text x="35" y="45" fill="#d4a017" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" font-weight="700" letter-spacing="1">EL-GEORGE CAD ARCHIVE // GUZAPE-HILLS-VILLA // SEC-01</text>
          <text x="765" y="45" text-anchor="end" fill="rgba(255,255,255,0.4)" font-family="monospace" font-size="11">REF: FCDA-GZP-2026-T1</text>
          
          <!-- Retaining Wall & Terraced Slope Schematics -->
          <!-- Natural Slope Line (dashed) -->
          <path d="M 80 120 L 720 380" stroke="rgba(255,255,255,0.25)" stroke-width="1.5" stroke-dasharray="6,4"/>
          <text x="640" y="340" fill="rgba(255,255,255,0.4)" font-family="monospace" font-size="10">ORIGINAL 28° INCLINE</text>
          
          <!-- Stepped Terraces -->
          <!-- Terrace 1 -->
          <path d="M 80 180 L 260 180 L 260 270 L 480 270 L 480 370 L 720 370" fill="none" stroke="#d4a017" stroke-width="2.5"/>
          <!-- Retaining Wall 1 -->
          <polygon points="250,180 265,180 280,270 250,270" fill="rgba(212, 160, 23, 0.18)" stroke="#d4a017" stroke-width="1.5"/>
          <circle cx="265" cy="245" r="4" fill="#d4a017"/>
          <text x="290" y="235" fill="#ffffff" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" font-weight="600">Retaining Wall #01 (H=3.2m)</text>
          <text x="290" y="250" fill="#d4a017" font-family="monospace" font-size="10">Weep-Hole Ø100mm @ 1.5m</text>
          
          <!-- Retaining Wall 2 -->
          <polygon points="470,270 485,270 500,370 470,370" fill="rgba(212, 160, 23, 0.18)" stroke="#d4a017" stroke-width="1.5"/>
          <circle cx="485" cy="340" r="4" fill="#d4a017"/>
          <text x="510" y="330" fill="#ffffff" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" font-weight="600">Retaining Wall #02 (H=3.0m)</text>
          <text x="510" y="345" fill="#d4a017" font-family="monospace" font-size="10">Rock Anchors 25mm Ø into Granite</text>

          <!-- Granular Bedrock Shading -->
          <path d="M 80 200 L 250 200 L 250 290 L 470 290 L 470 390 L 720 390 L 720 420 L 80 420 Z" fill="rgba(10, 28, 62, 0.5)"/>
          
          <!-- CAD Dimensions -->
          <line x1="80" y1="150" x2="260" y2="150" stroke="#d4a017" stroke-width="1"/>
          <line x1="80" y1="145" x2="80" y2="155" stroke="#d4a017" stroke-width="1"/>
          <line x1="260" y1="145" x2="260" y2="155" stroke="#d4a017" stroke-width="1"/>
          <text x="170" y="142" text-anchor="middle" fill="#d4a017" font-family="monospace" font-size="10">TERRACE 01: 7,500mm</text>

          <!-- Verification Stamp -->
          <rect x="580" y="70" width="180" height="48" rx="4" fill="rgba(212, 160, 23, 0.1)" stroke="#d4a017" stroke-width="1.2"/>
          <text x="670" y="90" text-anchor="middle" fill="#d4a017" font-family="'Plus Jakarta Sans', sans-serif" font-size="10" font-weight="700" letter-spacing="1">DANIEL GEORGE</text>
          <text x="670" y="106" text-anchor="middle" fill="#22c55e" font-family="monospace" font-size="9">FIELD AUDIT: PASSED</text>
        </svg>`
      },
      2: {
        title: "Stage 02: Deep Rock Anchoring & Substructure Raft",
        badge: "VERIFIED MILESTONE AUDIT • STAGE 02",
        specs: [
          { key: "Anchor Depth", val: "4.5m Granite Doweling" },
          { key: "Raft Thickness", val: "600mm Solid RC Slab" },
          { key: "Rebar Standard", val: "High-Yield TMT 16mm/20mm (BS 4449)" },
          { key: "Slump Tested", val: "110mm Tested On-Site" }
        ],
        log: "Chemical rock doweling installed at 1.2m centers into solid bedrock. Sub-slab waterproofing membrane (1200 gauge) heat-welded with protected perimeter laps. 600mm raft poured monolithically using ready-mix concrete with continuous mechanical vibratory compaction.",
        signoff: "Verified by Daniel George (Lead Structural & Turnkey Director)",
        inquiryText: "Hello Daniel George, I am reviewing your verified Guzape Stage 02 audit (Deep Rock Anchoring & Substructure Raft) and would like to discuss engineering my plot's substructure.",
        svg: `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
          <rect width="100%" height="100%" fill="#050d1d"/>
          <defs>
            <pattern id="cadGrid2" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(212, 160, 23, 0.08)" stroke-width="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#cadGrid2)"/>
          <text x="35" y="45" fill="#d4a017" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" font-weight="700" letter-spacing="1">EL-GEORGE CAD ARCHIVE // GUZAPE-HILLS-VILLA // SEC-02 RAFT</text>
          <text x="765" y="45" text-anchor="end" fill="rgba(255,255,255,0.4)" font-family="monospace" font-size="11">BS 8110 COMPLIANT</text>
          
          <!-- 600mm Solid RC Raft Section -->
          <rect x="100" y="160" width="600" height="75" fill="rgba(212, 160, 23, 0.18)" stroke="#d4a017" stroke-width="2"/>
          <text x="400" y="202" text-anchor="middle" fill="#ffffff" font-family="'Plus Jakarta Sans', sans-serif" font-size="13" font-weight="700">600mm MONOLITHIC REINFORCED RAFT SLAB (C30/37)</text>
          
          <!-- Rebar Grid Inside Raft -->
          <line x1="110" y1="175" x2="690" y2="175" stroke="#d4a017" stroke-width="1.5" stroke-dasharray="8,4"/>
          <line x1="110" y1="220" x2="690" y2="220" stroke="#d4a017" stroke-width="1.5" stroke-dasharray="8,4"/>

          <!-- Starter Column Stubs -->
          <rect x="180" y="90" width="45" height="70" fill="rgba(212, 160, 23, 0.25)" stroke="#d4a017" stroke-width="1.8"/>
          <rect x="380" y="90" width="45" height="70" fill="rgba(212, 160, 23, 0.25)" stroke="#d4a017" stroke-width="1.8"/>
          <rect x="580" y="90" width="45" height="70" fill="rgba(212, 160, 23, 0.25)" stroke="#d4a017" stroke-width="1.8"/>

          <!-- 4.5m Deep Granite Anchoring Dowels -->
          <g stroke="#22c55e" stroke-width="2.5">
            <line x1="160" y1="235" x2="160" y2="380"/>
            <line x1="260" y1="235" x2="260" y2="380"/>
            <line x1="360" y1="235" x2="360" y2="380"/>
            <line x1="460" y1="235" x2="460" y2="380"/>
            <line x1="560" y1="235" x2="560" y2="380"/>
            <line x1="640" y1="235" x2="640" y2="380"/>
          </g>
          <!-- Grout Bulbs -->
          <circle cx="160" cy="380" r="8" fill="#22c55e"/>
          <circle cx="260" cy="380" r="8" fill="#22c55e"/>
          <circle cx="360" cy="380" r="8" fill="#22c55e"/>
          <circle cx="460" cy="380" r="8" fill="#22c55e"/>
          <circle cx="560" cy="380" r="8" fill="#22c55e"/>
          <circle cx="640" cy="380" r="8" fill="#22c55e"/>

          <text x="400" y="410" text-anchor="middle" fill="#22c55e" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" font-weight="600">4.5m Chemical Rock Dowels Anchored into Solid Granite Bedrock</text>
          
          <!-- Verification Stamp -->
          <rect x="580" y="270" width="180" height="48" rx="4" fill="rgba(34, 197, 94, 0.1)" stroke="#22c55e" stroke-width="1.2"/>
          <text x="670" y="290" text-anchor="middle" fill="#ffffff" font-family="'Plus Jakarta Sans', sans-serif" font-size="10" font-weight="700">TENSION TEST</text>
          <text x="670" y="306" text-anchor="middle" fill="#22c55e" font-family="monospace" font-size="9">100% PULL RESISTANCE</text>
        </svg>`
      },
      3: {
        title: "Stage 03: Reinforced Concrete Core & Shear Walls",
        badge: "VERIFIED MILESTONE AUDIT • STAGE 03",
        specs: [
          { key: "Core Wall Thickness", val: "250mm High-Tensile RC" },
          { key: "28-Day Strength", val: "36.4 N/mm² (Target: 30 N/mm²)" },
          { key: "Shuttering System", val: "Precision Steel Panel Framing" },
          { key: "Testing Standard", val: "BS 8110 Structural Concrete" }
        ],
        log: "Vertical shear walls and structural stair core cast in monolithic vertical lifts. Laboratory crushing of 6 test cubes confirmed 28-day characteristic strength exceeding 36.4 N/mm². Core cured with moisture-retaining burlap sheeting for 14 days uninterrupted.",
        signoff: "Verified by Daniel George (Lead Structural & Turnkey Director)",
        inquiryText: "Hello Daniel George, I am reviewing your verified Guzape Stage 03 audit (Reinforced Concrete Core & Shear Walls) and would like to schedule a site walkthrough.",
        svg: `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
          <rect width="100%" height="100%" fill="#050d1d"/>
          <defs>
            <pattern id="cadGrid3" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(212, 160, 23, 0.08)" stroke-width="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#cadGrid3)"/>
          <text x="35" y="45" fill="#d4a017" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" font-weight="700" letter-spacing="1">EL-GEORGE CAD ARCHIVE // GUZAPE-HILLS-VILLA // SEC-03 SHEAR CORE</text>
          <text x="765" y="45" text-anchor="end" fill="rgba(255,255,255,0.4)" font-family="monospace" font-size="11">TEST: 36.4 N/mm²</text>

          <!-- Core Wall Structural Elevation Plan -->
          <rect x="250" y="110" width="300" height="250" fill="none" stroke="#d4a017" stroke-width="2"/>
          <rect x="270" y="130" width="260" height="210" fill="rgba(212, 160, 23, 0.12)" stroke="#d4a017" stroke-width="1.5"/>
          
          <!-- Column Junctions -->
          <rect x="235" y="95" width="30" height="30" fill="#d4a017"/>
          <rect x="535" y="95" width="30" height="30" fill="#d4a017"/>
          <rect x="235" y="345" width="30" height="30" fill="#d4a017"/>
          <rect x="535" y="345" width="30" height="30" fill="#d4a017"/>

          <!-- Rebar Cross Ties in Section -->
          <path d="M 270 130 L 530 340 M 270 340 L 530 130" stroke="rgba(212, 160, 23, 0.3)" stroke-width="1.5" stroke-dasharray="6,6"/>
          
          <!-- Elevator / Stair Shaft Center -->
          <rect x="330" y="170" width="140" height="130" fill="#050d1d" stroke="#d4a017" stroke-width="1.5"/>
          <text x="400" y="240" text-anchor="middle" fill="#d4a017" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" font-weight="700">CENTRAL STAIR &amp; LIFT SHAFT</text>
          <text x="400" y="258" text-anchor="middle" fill="rgba(255,255,255,0.6)" font-family="monospace" font-size="10">250mm RC SHEAR CASING</text>

          <!-- Strength Indicator Callout -->
          <line x1="565" y1="210" x2="650" y2="210" stroke="#22c55e" stroke-width="1.5"/>
          <circle cx="565" cy="210" r="4" fill="#22c55e"/>
          <rect x="650" y="185" width="120" height="50" rx="4" fill="rgba(34, 197, 94, 0.1)" stroke="#22c55e" stroke-width="1.2"/>
          <text x="710" y="205" text-anchor="middle" fill="#ffffff" font-family="'Plus Jakarta Sans', sans-serif" font-size="10" font-weight="700">28-DAY CUBE</text>
          <text x="710" y="222" text-anchor="middle" fill="#22c55e" font-family="monospace" font-size="11">36.4 N/mm²</text>
        </svg>`
      }
    },
    katampe: {
      1: {
        title: "Stage 01: Excavation & Stepped Strip Footings",
        badge: "VERIFIED MILESTONE AUDIT • STAGE 01",
        specs: [
          { key: "Footing Depth", val: "1.8m Below Natural Ground" },
          { key: "Soil Bearing Capacity", val: "280 kN/m² Certified" },
          { key: "Footing Width", val: "900mm Stepped RC Strip" },
          { key: "Strata Typology", val: "Dense Fractured Shale Ridge" }
        ],
        log: "Site cleared and setting-out verified against FCDA survey beacons. Trenches excavated through weathered shale into firm fractured rock strata. Stepped reinforced strip footings cast with starter bars for cantilever ground beam junction.",
        signoff: "Verified by Daniel George (Lead Structural & Turnkey Director)",
        inquiryText: "Hello Daniel George, I am reviewing your verified Katampe Stage 01 audit (Excavation & Stepped Strip Footings) and would like to consult on my Katampe Extension project.",
        svg: `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
          <rect width="100%" height="100%" fill="#050d1d"/>
          <defs>
            <pattern id="cadGridK1" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(212, 160, 23, 0.08)" stroke-width="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#cadGridK1)"/>
          <text x="35" y="45" fill="#d4a017" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" font-weight="700" letter-spacing="1">EL-GEORGE CAD ARCHIVE // KATAMPE-TRIPLEX // SEC-01 FOOTINGS</text>
          <text x="765" y="45" text-anchor="end" fill="rgba(255,255,255,0.4)" font-family="monospace" font-size="11">BEARING: 280 kN/m²</text>

          <!-- Stepped Trench Profile -->
          <path d="M 60 160 L 220 160 L 220 220 L 440 220 L 440 280 L 740 280" fill="none" stroke="#d4a017" stroke-width="2"/>
          
          <!-- Concrete Strip Footings (900mm) -->
          <rect x="80" y="160" width="120" height="50" fill="rgba(212, 160, 23, 0.2)" stroke="#d4a017" stroke-width="1.8"/>
          <rect x="260" y="220" width="140" height="50" fill="rgba(212, 160, 23, 0.2)" stroke="#d4a017" stroke-width="1.8"/>
          <rect x="500" y="280" width="180" height="50" fill="rgba(212, 160, 23, 0.2)" stroke="#d4a017" stroke-width="1.8"/>

          <!-- Starter Bars -->
          <line x1="140" y1="160" x2="140" y2="100" stroke="#d4a017" stroke-width="2"/>
          <line x1="330" y1="220" x2="330" y2="150" stroke="#d4a017" stroke-width="2"/>
          <line x1="590" y1="280" x2="590" y2="210" stroke="#d4a017" stroke-width="2"/>

          <!-- Soil Pressure Vectors -->
          <g stroke="#22c55e" stroke-width="1.5">
            <line x1="140" y1="230" x2="140" y2="250"/>
            <line x1="330" y1="290" x2="330" y2="310"/>
            <line x1="590" y1="350" x2="590" y2="370"/>
          </g>
          <text x="400" y="380" text-anchor="middle" fill="#22c55e" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" font-weight="600">Plate Load Verification: 280 kN/m² Verified Safe Bearing Capacity</text>
        </svg>`
      },
      2: {
        title: "Stage 02: Sub-Base Slab & Damp-Proof Membrane",
        badge: "VERIFIED MILESTONE AUDIT • STAGE 02",
        specs: [
          { key: "Hardcore Layer", val: "300mm Compacted Granite Blinding" },
          { key: "DPM Specification", val: "1200-Gauge Polyethylene Barrier" },
          { key: "Oversite Slab", val: "150mm C25 RC with A142 Mesh" },
          { key: "Anti-Termite Treatment", val: "Certified Chemical Soil Soak" }
        ],
        log: "Granite hardcore layer compacted in 150mm mechanical lifts to 98% Proctor density. Heavy-duty damp-proof membrane laid with 300mm sealed overlaps and turned up to DPC level. Ground slab poured and float-finished to ±3mm laser tolerance.",
        signoff: "Verified by Daniel George (Lead Structural & Turnkey Director)",
        inquiryText: "Hello Daniel George, I am reviewing your verified Katampe Stage 02 audit (Sub-Base Slab & Damp-Proof Membrane) and would like to discuss building on a ridge.",
        svg: `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
          <rect width="100%" height="100%" fill="#050d1d"/>
          <defs>
            <pattern id="cadGridK2" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(212, 160, 23, 0.08)" stroke-width="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#cadGridK2)"/>
          <text x="35" y="45" fill="#d4a017" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" font-weight="700" letter-spacing="1">EL-GEORGE CAD ARCHIVE // KATAMPE-TRIPLEX // SEC-02 SUB-BASE</text>
          
          <!-- Layer 1: Compacted Earth -->
          <rect x="100" y="280" width="600" height="70" fill="rgba(10, 28, 62, 0.6)" stroke="rgba(255,255,255,0.2)"/>
          <text x="120" y="320" fill="rgba(255,255,255,0.5)" font-family="monospace" font-size="11">NATURAL STRATA + ANTI-TERMITE BARRIER</text>
          
          <!-- Layer 2: 300mm Compacted Hardcore -->
          <rect x="100" y="220" width="600" height="60" fill="rgba(212, 160, 23, 0.12)" stroke="#d4a017" stroke-width="1.2"/>
          <text x="120" y="255" fill="#d4a017" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" font-weight="600">300mm VIBRATED GRANITE HARDCORE BLINDING</text>
          
          <!-- Layer 3: 1200 Gauge DPM (Cyan/Green line) -->
          <line x1="90" y1="218" x2="710" y2="218" stroke="#22c55e" stroke-width="3"/>
          <text x="715" y="222" fill="#22c55e" font-family="monospace" font-size="10">1200-GAUGE DPM</text>

          <!-- Layer 4: 150mm C25 Oversite Slab -->
          <rect x="100" y="165" width="600" height="50" fill="rgba(212, 160, 23, 0.25)" stroke="#d4a017" stroke-width="2"/>
          <line x1="110" y1="190" x2="690" y2="190" stroke="#d4a017" stroke-width="1.5" stroke-dasharray="6,4"/>
          <text x="120" y="195" fill="#ffffff" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" font-weight="700">150mm REINFORCED OVERSITE SLAB (A142 MESH)</text>
        </svg>`
      }
    },
    maitama: {
      1: {
        title: "Stage 01: Structural Integrity Audit & Non-Destructive Testing",
        badge: "VERIFIED MILESTONE AUDIT • STAGE 01",
        specs: [
          { key: "Testing Methods", val: "Schmidt Hammer & Ultrasonic Pulse" },
          { key: "Frame Verification", val: "Cleared for 18.5m Clear Open Span" },
          { key: "Tested Compressive Strength", val: "28.5 to 33.0 N/mm² across 24 Columns" },
          { key: "Safety Factor", val: "1.6x Factor of Safety Maintained" }
        ],
        log: "Comprehensive structural condition assessment executed across all 24 existing load-bearing reinforced concrete columns. Rebound hammer testing showed compressive strengths between 28.5 and 33 N/mm². Structural drawings cleared for interior wall removal and universal steel beam installations.",
        signoff: "Verified by Daniel George (Lead Structural & Turnkey Director)",
        inquiryText: "Hello Daniel George, I am reviewing your verified Maitama Stage 01 audit (Structural Integrity Audit) and would like to discuss a luxury renovation.",
        svg: `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
          <rect width="100%" height="100%" fill="#050d1d"/>
          <defs>
            <pattern id="cadGridM1" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(212, 160, 23, 0.08)" stroke-width="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#cadGridM1)"/>
          <text x="35" y="45" fill="#d4a017" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" font-weight="700" letter-spacing="1">EL-GEORGE CAD ARCHIVE // MAITAMA-MODERNIZATION // NDT AUDIT</text>
          <text x="765" y="45" text-anchor="end" fill="rgba(255,255,255,0.4)" font-family="monospace" font-size="11">BS 1881 PART 204</text>

          <!-- Building Frame Grid with Column Audit Nodes -->
          <rect x="120" y="100" width="560" height="240" fill="none" stroke="#d4a017" stroke-width="1.8"/>
          
          <!-- Column Nodes with Rebound Test Ratings -->
          <g fill="#22c55e" stroke="#ffffff" stroke-width="1">
            <circle cx="160" cy="130" r="14"/><text x="160" y="134" text-anchor="middle" fill="#000" font-family="monospace" font-size="9" font-weight="700">31</text>
            <circle cx="320" cy="130" r="14"/><text x="320" y="134" text-anchor="middle" fill="#000" font-family="monospace" font-size="9" font-weight="700">29</text>
            <circle cx="480" cy="130" r="14"/><text x="480" y="134" text-anchor="middle" fill="#000" font-family="monospace" font-size="9" font-weight="700">33</text>
            <circle cx="640" cy="130" r="14"/><text x="640" y="134" text-anchor="middle" fill="#000" font-family="monospace" font-size="9" font-weight="700">30</text>
            
            <circle cx="160" cy="220" r="14"/><text x="160" y="224" text-anchor="middle" fill="#000" font-family="monospace" font-size="9" font-weight="700">32</text>
            <circle cx="320" cy="220" r="14"/><text x="320" y="224" text-anchor="middle" fill="#000" font-family="monospace" font-size="9" font-weight="700">28</text>
            <circle cx="480" cy="220" r="14"/><text x="480" y="224" text-anchor="middle" fill="#000" font-family="monospace" font-size="9" font-weight="700">31</text>
            <circle cx="640" cy="220" r="14"/><text x="640" y="224" text-anchor="middle" fill="#000" font-family="monospace" font-size="9" font-weight="700">32</text>

            <circle cx="160" cy="310" r="14"/><text x="160" y="314" text-anchor="middle" fill="#000" font-family="monospace" font-size="9" font-weight="700">30</text>
            <circle cx="320" cy="310" r="14"/><text x="320" y="314" text-anchor="middle" fill="#000" font-family="monospace" font-size="9" font-weight="700">31</text>
            <circle cx="480" cy="310" r="14"/><text x="480" y="314" text-anchor="middle" fill="#000" font-family="monospace" font-size="9" font-weight="700">33</text>
            <circle cx="640" cy="310" r="14"/><text x="640" y="314" text-anchor="middle" fill="#000" font-family="monospace" font-size="9" font-weight="700">29</text>
          </g>

          <!-- Steel Beam Retrofit Alignment (Highlighted in Gold) -->
          <line x1="160" y1="220" x2="640" y2="220" stroke="#d4a017" stroke-width="4" stroke-dasharray="10,6"/>
          <text x="400" y="205" text-anchor="middle" fill="#d4a017" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" font-weight="700">PLANNED 18.5m UNIVERSAL STEEL BEAM INSERTION</text>
          <text x="400" y="380" text-anchor="middle" fill="#22c55e" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" font-weight="600">All 24 Existing Structural Columns Certified Fit for Heavy Load Transfer</text>
        </svg>`
      }
    },
    jabi: {
      1: {
        title: "Stage 01: Geotechnical Core Borings & Riparian Permitting",
        badge: "VERIFIED MILESTONE AUDIT • STAGE 01",
        specs: [
          { key: "Borehole Depth", val: "15.0m Rotary Core Drilling" },
          { key: "Water Table", val: "1.4m Below Surface (Riparian)" },
          { key: "Statutory Approval", val: "FCDA Environmental & Riparian Cleared" },
          { key: "Sub-Strata", val: "Dense Gneiss Foundation Bed" }
        ],
        log: "Rotary drilling confirmed depth of load-bearing strata. Water table monitored at 1.4m below ground level, mandating sulphate-resistant subterranean design and continuous dewatering protocols during earthworks. Ecological buffer approved by Abuja Development Control.",
        signoff: "Verified by Daniel George (Lead Structural & Turnkey Director)",
        inquiryText: "Hello Daniel George, I am reviewing your verified Jabi Stage 01 audit (Geotechnical Core Borings) and would like to discuss building on a waterfront plot.",
        svg: `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
          <rect width="100%" height="100%" fill="#050d1d"/>
          <defs>
            <pattern id="cadGridJ1" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(212, 160, 23, 0.08)" stroke-width="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#cadGridJ1)"/>
          <text x="35" y="45" fill="#d4a017" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" font-weight="700" letter-spacing="1">EL-GEORGE CAD ARCHIVE // JABI-LAKEFRONT // SEC-01 GEOTECH</text>
          
          <!-- Water Line -->
          <line x1="60" y1="160" x2="740" y2="160" stroke="#38bdf8" stroke-width="2" stroke-dasharray="8,4"/>
          <text x="80" y="150" fill="#38bdf8" font-family="monospace" font-size="11">HIGH WATER TABLE: -1.40m NGL</text>

          <!-- Core Boring Logs (4 Columns) -->
          <g fill="rgba(212, 160, 23, 0.15)" stroke="#d4a017" stroke-width="1.5">
            <rect x="140" y="160" width="30" height="200"/>
            <rect x="300" y="160" width="30" height="200"/>
            <rect x="460" y="160" width="30" height="200"/>
            <rect x="620" y="160" width="30" height="200"/>
          </g>
          <text x="155" y="380" text-anchor="middle" fill="#d4a017" font-family="monospace" font-size="10">BH-01 (15m)</text>
          <text x="315" y="380" text-anchor="middle" fill="#d4a017" font-family="monospace" font-size="10">BH-02 (15m)</text>
          <text x="475" y="380" text-anchor="middle" fill="#d4a017" font-family="monospace" font-size="10">BH-03 (15m)</text>
          <text x="635" y="380" text-anchor="middle" fill="#d4a017" font-family="monospace" font-size="10">BH-04 (15m)</text>
          
          <text x="400" y="415" text-anchor="middle" fill="#22c55e" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" font-weight="600">FCDA Ecological & Riparian Construction Clearances Formally Issued</text>
        </svg>`
      },
      2: {
        title: "Stage 02: Marine-Grade Raft Substructure",
        badge: "VERIFIED MILESTONE AUDIT • STAGE 02",
        specs: [
          { key: "Cement Matrix", val: "Sulphate-Resistant Type V (BS 4027)" },
          { key: "Raft Depth", val: "750mm Monolithic Slab" },
          { key: "Waterproofing", val: "Dual-Layer Bituminous Tanking" },
          { key: "Joint Sealant", val: "Hydrophilic Swellable Waterstops" }
        ],
        log: "750mm marine-grade raft poured utilizing sulphate-resisting cement to counteract lake moisture vapor. Continuous bentonite/hydrophilic waterstop strips embedded at all construction cold joints. Multi-layer tanking membrane wrapped up to finished floor level.",
        signoff: "Verified by Daniel George (Lead Structural & Turnkey Director)",
        inquiryText: "Hello Daniel George, I am reviewing your verified Jabi Stage 02 audit (Marine-Grade Raft Substructure) and would like to consult on my waterfront foundation.",
        svg: `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
          <rect width="100%" height="100%" fill="#050d1d"/>
          <defs>
            <pattern id="cadGridJ2" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(212, 160, 23, 0.08)" stroke-width="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#cadGridJ2)"/>
          <text x="35" y="45" fill="#d4a017" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" font-weight="700" letter-spacing="1">EL-GEORGE CAD ARCHIVE // JABI-LAKEFRONT // SEC-02 MARINE RAFT</text>
          
          <!-- 750mm Deep Raft Body -->
          <rect x="100" y="160" width="600" height="90" fill="rgba(212, 160, 23, 0.2)" stroke="#d4a017" stroke-width="2"/>
          <text x="400" y="210" text-anchor="middle" fill="#ffffff" font-family="'Plus Jakarta Sans', sans-serif" font-size="13" font-weight="700">750mm SULPHATE-RESISTANT TYPE V RC RAFT</text>

          <!-- Dual Layer Waterproofing Tanking Envelope -->
          <path d="M 85 130 L 85 265 L 715 265 L 715 130" fill="none" stroke="#38bdf8" stroke-width="3"/>
          <text x="400" y="295" text-anchor="middle" fill="#38bdf8" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" font-weight="600">Dual-Layer Bituminous Tanking Membrane &bull; 100% Moisture Seal</text>
          
          <!-- Hydrophilic Swellable Waterstops -->
          <rect x="250" y="150" width="15" height="15" fill="#22c55e"/>
          <rect x="535" y="150" width="15" height="15" fill="#22c55e"/>
          <text x="400" y="340" text-anchor="middle" fill="#22c55e" font-family="monospace" font-size="11">HYDROPHILIC SWELLABLE WATERSTOPS EMBEDDED AT ALL COLD JOINTS</text>
        </svg>`
      },
      3: {
        title: "Stage 03: Reinforced Ground Frame",
        badge: "VERIFIED MILESTONE AUDIT • STAGE 03",
        specs: [
          { key: "Column Profiles", val: "400x400mm RC Heavy Columns" },
          { key: "Verticality Tolerance", val: "Laser Verified within ±2mm" },
          { key: "Formwork Quality", val: "Fair-Face Marine Film Plywood" },
          { key: "21-Day Strength", val: "32.8 N/mm² Achieved" }
        ],
        log: "Ground floor frame and perimeter retaining stub-walls cast in fair-face marine plywood formwork. Laser alignment verified verticality within 2mm across all 18 structural columns. Cube compression tests reached 32.8 N/mm² at 21 days.",
        signoff: "Verified by Daniel George (Lead Structural & Turnkey Director)",
        inquiryText: "Hello Daniel George, I am reviewing your verified Jabi Stage 03 audit (Reinforced Ground Frame) and would like to discuss my villa framing.",
        svg: `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
          <rect width="100%" height="100%" fill="#050d1d"/>
          <defs>
            <pattern id="cadGridJ3" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(212, 160, 23, 0.08)" stroke-width="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#cadGridJ3)"/>
          <text x="35" y="45" fill="#d4a017" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" font-weight="700" letter-spacing="1">EL-GEORGE CAD ARCHIVE // JABI-LAKEFRONT // SEC-03 GROUND FRAME</text>
          
          <!-- Columns -->
          <g fill="rgba(212, 160, 23, 0.25)" stroke="#d4a017" stroke-width="2">
            <rect x="150" y="120" width="40" height="200"/>
            <rect x="310" y="120" width="40" height="200"/>
            <rect x="470" y="120" width="40" height="200"/>
            <rect x="630" y="120" width="40" height="200"/>
          </g>
          <!-- Ground Beam Tie -->
          <rect x="120" y="300" width="570" height="40" fill="rgba(212, 160, 23, 0.15)" stroke="#d4a017" stroke-width="1.8"/>
          <!-- Plinth Level Beam Tie -->
          <rect x="120" y="120" width="570" height="35" fill="rgba(212, 160, 23, 0.15)" stroke="#d4a017" stroke-width="1.8"/>

          <!-- Laser Plummet Guides (dashed cyan) -->
          <line x1="170" y1="80" x2="170" y2="360" stroke="#38bdf8" stroke-width="1.2" stroke-dasharray="4,4"/>
          <line x1="330" y1="80" x2="330" y2="360" stroke="#38bdf8" stroke-width="1.2" stroke-dasharray="4,4"/>
          <line x1="490" y1="80" x2="490" y2="360" stroke="#38bdf8" stroke-width="1.2" stroke-dasharray="4,4"/>
          <line x1="650" y1="80" x2="650" y2="360" stroke="#38bdf8" stroke-width="1.2" stroke-dasharray="4,4"/>
          
          <text x="400" y="390" text-anchor="middle" fill="#38bdf8" font-family="'Plus Jakarta Sans', sans-serif" font-size="11" font-weight="600">Laser Plummet Verticality: ±2mm True-Plumb across all 18 Columns</text>
        </svg>`
      },
      4: {
        title: "Stage 04: Double-Height Portal Beams",
        badge: "VERIFIED MILESTONE AUDIT • STAGE 04",
        specs: [
          { key: "Clear Span", val: "9.8m Unsupported Open Portal" },
          { key: "Beam Dimensions", val: "800mm Depth x 350mm Width" },
          { key: "Pre-Camber Offset", val: "18mm Upward Camber Applied" },
          { key: "Post-Strip Deflection", val: "Under 3mm (BS 8110 Compliant)" }
        ],
        log: "Heavy structural portal frame cast spanning the 9.8m lake-facing glazed living atrium. High-strength steel reinforcement cage inspected and spaced with concrete cover blocks. Post-pour deflection measurement registered under 3mm, well within BS 8110 safety allowances.",
        signoff: "Verified by Daniel George (Lead Structural & Turnkey Director)",
        inquiryText: "Hello Daniel George, I am reviewing your verified Jabi Stage 04 audit (Double-Height Portal Beams) and would like to discuss wide-span engineering.",
        svg: `<svg viewBox="0 0 800 450" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
          <rect width="100%" height="100%" fill="#050d1d"/>
          <defs>
            <pattern id="cadGridJ4" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(212, 160, 23, 0.08)" stroke-width="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#cadGridJ4)"/>
          <text x="35" y="45" fill="#d4a017" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" font-weight="700" letter-spacing="1">EL-GEORGE CAD ARCHIVE // JABI-LAKEFRONT // SEC-04 PORTAL BEAM</text>
          <text x="765" y="45" text-anchor="end" fill="rgba(255,255,255,0.4)" font-family="monospace" font-size="11">SPAN: 9,800mm</text>

          <!-- Heavy Portal Frame Elevation -->
          <!-- Left Column (Double Height) -->
          <rect x="120" y="100" width="50" height="260" fill="rgba(212, 160, 23, 0.25)" stroke="#d4a017" stroke-width="2"/>
          <!-- Right Column (Double Height) -->
          <rect x="630" y="100" width="50" height="260" fill="rgba(212, 160, 23, 0.25)" stroke="#d4a017" stroke-width="2"/>
          
          <!-- 800mm Deep Portal Beam -->
          <rect x="120" y="100" width="560" height="60" fill="rgba(212, 160, 23, 0.3)" stroke="#d4a017" stroke-width="2"/>
          
          <!-- High-Span Lake Vista Atrium Glass Outline -->
          <rect x="170" y="160" width="460" height="200" fill="rgba(56, 189, 248, 0.05)" stroke="rgba(56, 189, 248, 0.4)" stroke-dasharray="6,4"/>
          <text x="400" y="260" text-anchor="middle" fill="#38bdf8" font-family="'Plus Jakarta Sans', sans-serif" font-size="13" font-weight="700">PANORAMIC LAKE-FACING ATRIUM GLAZING</text>
          
          <!-- Dimension Line 9,800mm -->
          <line x1="170" y1="80" x2="630" y2="80" stroke="#d4a017" stroke-width="1.2"/>
          <line x1="170" y1="75" x2="170" y2="85" stroke="#d4a017" stroke-width="1.2"/>
          <line x1="630" y1="75" x2="630" y2="85" stroke="#d4a017" stroke-width="1.2"/>
          <text x="400" y="73" text-anchor="middle" fill="#d4a017" font-family="monospace" font-size="11">CLEAR SPAN: 9,800mm</text>

          <text x="400" y="390" text-anchor="middle" fill="#22c55e" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" font-weight="600">Post-Formwork Deflection: 2.8mm Measured (Permissible Limit: 28mm)</text>
        </svg>`
      }
    }
  };

  const milestoneModal = document.getElementById("milestoneModal");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalAuditBadge = document.getElementById("modalAuditBadge");
  const modalAuditTitle = document.getElementById("modalAuditTitle");
  const modalMediaSlot = document.getElementById("modalMediaSlot");
  const modalSpecsGrid = document.getElementById("modalSpecsGrid");
  const modalFieldLogDesc = document.getElementById("modalFieldLogDesc");
  const modalSignoffVal = document.getElementById("modalSignoffVal");
  const modalInquireBtn = document.getElementById("modalInquireBtn");

  let modalTriggerElement = null;

  const openMilestoneModal = (projectKey, stageNum) => {
    if (!milestoneModal || !MILESTONE_AUDIT_DATA[projectKey] || !MILESTONE_AUDIT_DATA[projectKey][stageNum]) {
      return;
    }

    const data = MILESTONE_AUDIT_DATA[projectKey][stageNum];
    modalTriggerElement = document.activeElement;

    // Populate contents
    if (modalAuditBadge) modalAuditBadge.textContent = data.badge;
    if (modalAuditTitle) modalAuditTitle.textContent = data.title;
    if (modalMediaSlot) modalMediaSlot.innerHTML = data.svg;
    if (modalFieldLogDesc) modalFieldLogDesc.textContent = data.log;
    if (modalSignoffVal) modalSignoffVal.innerHTML = data.signoff;

    // Populate specs grid
    if (modalSpecsGrid) {
      modalSpecsGrid.innerHTML = data.specs.map((spec) => `
        <div class="modal-spec-entry">
          <span class="modal-spec-key">${spec.key}</span>
          <span class="modal-spec-val">${spec.val}</span>
        </div>
      `).join("");
    }

    // Set WhatsApp inquiry link
    if (modalInquireBtn) {
      const waUrl = `https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent(data.inquiryText)}`;
      modalInquireBtn.href = waUrl;
    }

    // Show modal immediately
    milestoneModal.removeAttribute("hidden");
    milestoneModal.classList.add("active");
    milestoneModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    // Focus close button for accessibility
    window.setTimeout(() => {
      if (modalCloseBtn) modalCloseBtn.focus();
    }, 60);
  };

  const closeMilestoneModal = () => {
    if (!milestoneModal) return;

    milestoneModal.classList.remove("active");
    milestoneModal.setAttribute("aria-hidden", "true");

    window.setTimeout(() => {
      milestoneModal.setAttribute("hidden", "");
      document.body.style.overflow = "";

      if (modalTriggerElement && typeof modalTriggerElement.focus === "function") {
        modalTriggerElement.focus();
      }
    }, 220);
  };

  // Attach event delegation for completed milestone inspection triggers
  document.addEventListener("click", (e) => {
    const trigger = e.target.closest(".milestone-node.completed[data-project]");
    if (trigger) {
      const projectKey = trigger.getAttribute("data-project");
      const stageNum = trigger.getAttribute("data-stage");
      if (projectKey && stageNum) {
        openMilestoneModal(projectKey, stageNum);
      }
    }
  });

  // Keyboard activation (Enter / Space) for milestone nodes
  document.addEventListener("keydown", (e) => {
    const trigger = e.target.closest(".milestone-node.completed[data-project]");
    if (trigger && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      const projectKey = trigger.getAttribute("data-project");
      const stageNum = trigger.getAttribute("data-stage");
      if (projectKey && stageNum) {
        openMilestoneModal(projectKey, stageNum);
      }
    }
  });

  // Close button click
  if (modalCloseBtn) {
    modalCloseBtn.addEventListener("click", closeMilestoneModal);
  }

  // Backdrop click dismissal
  if (milestoneModal) {
    milestoneModal.addEventListener("click", (e) => {
      if (e.target === milestoneModal) {
        closeMilestoneModal();
      }
    });

    // Keyboard controls: Escape to close, Tab trapping
    document.addEventListener("keydown", (e) => {
      if (!milestoneModal.classList.contains("active")) return;

      if (e.key === "Escape") {
        e.preventDefault();
        closeMilestoneModal();
      } else if (e.key === "Tab") {
        const focusables = Array.from(
          milestoneModal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
        ).filter((el) => !el.hasAttribute("disabled") && el.offsetParent !== null);

        if (focusables.length === 0) return;

        const firstEl = focusables[0];
        const lastEl = focusables[focusables.length - 1];

        if (e.shiftKey && document.activeElement === firstEl) {
          e.preventDefault();
          lastEl.focus();
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault();
          firstEl.focus();
        }
      }
    });
  }

  // ── 12. URL PARAMETER PROJECT PRE-SELECTION (FOR CONTACT FORM) ──────────
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const projectSlug = urlParams.get("project");
    const serviceSlug = urlParams.get("service");

    const clientDetailsField = document.getElementById("clientDetails");
    const clientServiceSelect = document.getElementById("clientService");
    const clientDistrictInput = document.getElementById("clientDistrict");

    const PROJECT_LABELS = {
      guzape: "Guzape Hillside Villa (Ongoing Build)",
      katampe: "Katampe Extension Contemporary Triplex (Ongoing Build)",
      maitama: "Maitama Diplomatic Executive Modernization (Ongoing Build)",
      jabi: "Jabi Lakefront Villa (Ongoing Build)"
    };

    if (projectSlug && clientDetailsField && !clientDetailsField.value.trim()) {
      const projName = PROJECT_LABELS[projectSlug.toLowerCase()] || `${projectSlug} Active Build`;
      clientDetailsField.value = `I am reviewing your active dossier for ${projName} and would like to schedule a technical consultation for a similar project.`;
    }

    if (projectSlug && clientDistrictInput && !clientDistrictInput.value.trim()) {
      if (projectSlug === "guzape") clientDistrictInput.value = "Guzape Hills";
      else if (projectSlug === "katampe") clientDistrictInput.value = "Katampe Extension";
      else if (projectSlug === "maitama") clientDistrictInput.value = "Maitama";
      else if (projectSlug === "jabi") clientDistrictInput.value = "Jabi Lakefront";
    }

    if (serviceSlug && clientServiceSelect) {
      if (serviceSlug === "architectural") clientServiceSelect.value = "architectural-design";
      else if (serviceSlug === "construction") clientServiceSelect.value = "turnkey-construction";
      else if (serviceSlug === "renovation") clientServiceSelect.value = "luxury-renovation";
      else if (serviceSlug === "joinery") clientServiceSelect.value = "bespoke-joinery";
      else if (serviceSlug === "management") clientServiceSelect.value = "project-management";
      else if (serviceSlug === "fcda") clientServiceSelect.value = "fcda-vetting";
    }

    // Direct modal auto-trigger via URL (e.g. ?audit=guzape-1)
    const auditParam = urlParams.get("audit");
    if (auditParam) {
      const parts = auditParam.split("-");
      if (parts.length === 2 && MILESTONE_AUDIT_DATA[parts[0]] && MILESTONE_AUDIT_DATA[parts[0]][parts[1]]) {
        window.setTimeout(() => {
          openMilestoneModal(parts[0], parts[1]);
        }, 150);
      }
    }
  } catch (err) {
    // Graceful fallback if URLSearchParams is unavailable
  }

});
