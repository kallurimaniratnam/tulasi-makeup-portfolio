
// Artist details
const ARTIST = {
  name: "Tulasi Makeup Artist",
  city: "Visakhapatnam, Vizianagaram, Hyderabad",
  instagram: "@tulasi_makeup_artist_26",
  whatsappNumber: "918309744928",
};

// Update artist details on the website
document.querySelectorAll("[data-artist]").forEach(el => {
  el.textContent = ARTIST.name.toUpperCase();
});

document.querySelectorAll("[data-location]").forEach(el => {
  el.textContent = ARTIST.city;
});

document.querySelectorAll("[data-instagram]").forEach(el => {
  el.textContent = ARTIST.instagram;
});

document.title = `${ARTIST.name} | Makeup Artist`;

// WhatsApp link
const wa = document.getElementById("whatsapp-link");

if (wa) {
  if (ARTIST.whatsappNumber) {
    const message = encodeURIComponent(
      "Hi! I viewed your makeup portfolio and would like to enquire about a booking."
    );
    wa.href = `https://wa.me/${ARTIST.whatsappNumber}?text=${message}`;
  } else {
    wa.href = "#contact";
  }
}

// Mobile navigation
const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");

if (menuButton && nav) {
  menuButton.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.textContent = open ? "×" : "☰";
  });

  nav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.textContent = "☰";
    });
  });
}

// Portfolio category filters
const filterButtons = document.querySelectorAll(".filter");
const workCards = document.querySelectorAll(".work-card");

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    const selectedFilter = button.dataset.filter;

    filterButtons.forEach(item => {
      item.classList.toggle("active", item === button);
    });

    workCards.forEach(card => {
      const category = card.dataset.category;

      const shouldShow =
        selectedFilter === "all" || category === selectedFilter;

      card.classList.toggle("hidden", !shouldShow);
    });
  });
});

// Connect the new Contact section buttons

const whatsappButton = document.querySelector("[data-whatsapp]");
const instagramButton = document.querySelector("[data-instagram]");

if (whatsappButton) {
  const message = encodeURIComponent(
    "Hi! I viewed your makeup portfolio and would like to enquire about a booking."
  );

  whatsappButton.href =
    `https://wa.me/${ARTIST.whatsappNumber}?text=${message}`;

  whatsappButton.target = "_blank";
}

if (instagramButton) {
  instagramButton.href =
    "https://www.instagram.com/tulasi_makeup_artist_26/";

  instagramButton.target = "_blank";
}
