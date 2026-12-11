// Update this value to change the community-impact counter.
const donationTotal = 0;
const donationGoal = 500;

document.addEventListener("DOMContentLoaded", () => {
  const body = document.body;
  const themeToggle = document.querySelector(".theme-toggle");
  const savedTheme = localStorage.getItem("lmb-theme");
  if (savedTheme === "dark") body.classList.add("dark-mode");

  themeToggle?.addEventListener("click", () => {
    body.classList.toggle("dark-mode");
    localStorage.setItem("lmb-theme", body.classList.contains("dark-mode") ? "dark" : "light");
  });

  const menuToggle = document.querySelector(".menu-toggle");
  const mainNav = document.querySelector(".main-nav");
  menuToggle?.addEventListener("click", () => {
    const expanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!expanded));
    menuToggle.setAttribute("aria-label", expanded ? "Open navigation" : "Close navigation");
    mainNav?.classList.toggle("open", !expanded);
  });

  document.querySelectorAll('a[href*="#"]').forEach((link) => {
    const targetUrl = new URL(link.href, window.location.href);
    if (targetUrl.pathname !== window.location.pathname || !targetUrl.hash) return;
    link.addEventListener("click", (event) => {
      const target = document.querySelector(targetUrl.hash);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      history.replaceState(null, "", targetUrl.hash);
      mainNav?.classList.remove("open");
      menuToggle?.setAttribute("aria-expanded", "false");
    });
  });

  const donationElement = document.querySelector("#donation-total");
  if (donationElement) {
    const amount = Math.max(0, donationTotal);
    const percent = Math.min(100, Math.round((amount / donationGoal) * 100));
    donationElement.textContent = `$${amount.toLocaleString("en-US")}`;
    document.querySelector(".progress-fill").style.width = `${percent}%`;
    document.querySelector(".progress-track").setAttribute("aria-valuenow", String(amount));
    document.querySelector("#donation-percent").textContent = `${percent}%`;
  }

  const slides = Array.from(document.querySelectorAll(".slide"));
  if (slides.length > 1) {
    let activeSlide = 0;
    const updateSlides = () => {
      slides.forEach((slide, index) => slide.classList.toggle("active", index === activeSlide));
      const count = document.querySelector(".slide-count");
      if (count) count.textContent = `${String(activeSlide + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
    };
    document.querySelector(".slide-prev")?.addEventListener("click", () => {
      activeSlide = (activeSlide - 1 + slides.length) % slides.length;
      updateSlides();
    });
    document.querySelector(".slide-next")?.addEventListener("click", () => {
      activeSlide = (activeSlide + 1) % slides.length;
      updateSlides();
    });
    window.setInterval(() => {
      activeSlide = (activeSlide + 1) % slides.length;
      updateSlides();
    }, 5500);
  }

  const popup = document.querySelector(".promo-popup");
  if (popup && !sessionStorage.getItem("lmb-promo-dismissed")) {
    window.setTimeout(() => { popup.hidden = false; }, 1800);
    popup.querySelector(".popup-close")?.addEventListener("click", () => {
      popup.hidden = true;
      sessionStorage.setItem("lmb-promo-dismissed", "true");
    });
    popup.querySelector("a")?.addEventListener("click", () => {
      sessionStorage.setItem("lmb-promo-dismissed", "true");
    });
  }

  const contactForm = document.querySelector("#contact-form");
  contactForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const fields = {
      name: document.querySelector("#contact-name"),
      email: document.querySelector("#contact-email"),
      phone: document.querySelector("#contact-phone"),
      message: document.querySelector("#contact-message")
    };
    const errors = {
      name: fields.name.value.trim().length < 2 ? "Please enter your name." : "",
      email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.value.trim()) ? "" : "Please enter a valid email address.",
      phone: fields.phone.value.trim() && !/^[+()\d.\-\s]{7,20}$/.test(fields.phone.value.trim()) ? "Please enter a valid phone number." : "",
      message: fields.message.value.trim().length < 10 ? "Please enter at least 10 characters." : ""
    };
    Object.entries(errors).forEach(([field, message]) => {
      document.querySelector(`#${field}-error`).textContent = message;
      fields[field].setAttribute("aria-invalid", String(Boolean(message)));
    });
    const status = document.querySelector(".form-status");
    if (Object.values(errors).some(Boolean)) {
      status.textContent = "Please correct the highlighted fields and try again.";
      return;
    }
    status.textContent = "Thanks! Your message is valid. Please call us to send it, as this demo form does not submit online.";
    contactForm.reset();
    Object.values(fields).forEach((field) => field.removeAttribute("aria-invalid"));
  });
});

if (window.jQuery) {
  jQuery(($) => {
    $(".faq-question").on("click", function () {
      const question = $(this);
      const answer = question.next(".faq-answer");
      const isExpanded = question.attr("aria-expanded") === "true";
      $(".faq-question").not(question).attr("aria-expanded", "false").next(".faq-answer").stop(true, true).slideUp(180, function () { $(this).prop("hidden", true); });
      question.attr("aria-expanded", String(!isExpanded));
      if (isExpanded) {
        answer.stop(true, true).slideUp(180, () => answer.prop("hidden", true));
      } else {
        answer.prop("hidden", false).hide().stop(true, true).slideDown(180);
      }
    });

    $(".text-toggle").on("click", function () {
      const button = $(this);
      const details = button.next(".service-detail");
      const isExpanded = button.attr("aria-expanded") === "true";
      button.attr("aria-expanded", String(!isExpanded));
      button.find("span").text(isExpanded ? "＋" : "−");
      details.stop(true, true).slideToggle(180, () => details.prop("hidden", isExpanded));
    });

    const updateEstimate = () => {
      const size = Math.max(0, Number($("#lawn-size").val()) || 0);
      const selected = $("input[name='service']:checked").map((_, input) => input.value).get();
      const mowingCost = (size / 1000) * 8.99;
      if (!size || !selected.length) {
        $("#estimate-price").text("$0.00");
        return;
      }
      let total = 9.99;
      if (selected.includes("mowing")) total += mowingCost;
      if (selected.includes("edging")) total += mowingCost * 0.2;
      if (selected.includes("hedges")) total += mowingCost * 0.4;
      if (selected.includes("cleanup")) total += mowingCost * 0.25;
      $("#estimate-price").text(`$${(Math.round(total * 100) / 100).toFixed(2)}`);
    };
    $("#lawn-size, input[name='service']").on("input change", updateEstimate);
    updateEstimate();
  });
}
