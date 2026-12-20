
const SUPABASE_URL = "https://ybxqjseosdtpglncozpm.supabase.co";
const SUPABASE_KEY = "sb_publishable_UIPDzabpDuf6cym9ZIc7vQ_SKtwUafm";

const publicSupabase = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

async function loadPublicGallery() {
  const filters = document.querySelector(".filters");
  const gallery = document.querySelector(".gallery");

  if (!filters || !gallery) return;

  filters.innerHTML = '<button class="filter active" data-filter="all">All Looks</button>';
  gallery.innerHTML = "<p>Loading photos...</p>";

  const { data: categories, error: categoryError } =
    await publicSupabase
      .from("categories")
      .select("*")
      .order("id");

  if (categoryError) {
    gallery.textContent = "Could not load categories.";
    console.error(categoryError);
    return;
  }

  const { data: photos, error: photoError } =
    await publicSupabase
      .from("portfolio_images")
      .select("*")
      .order("created_at", { ascending: false });

  if (photoError) {
    gallery.textContent = "Could not load photos.";
    console.error(photoError);
    return;
  }

  categories.forEach(category => {
    const button = document.createElement("button");
    button.className = "filter";
    button.textContent = category.name;
    button.dataset.filter = String(category.id);

    filters.appendChild(button);
  });

  gallery.innerHTML = "";

  if (!photos || photos.length === 0) {
    gallery.textContent = "Photos will appear here soon.";
    return;
  }

  photos.forEach(photo => {
    const category = categories.find(
      item => String(item.id) === String(photo.category_id)
    );

    const card = document.createElement("article");
    card.className = "work-card";
    card.dataset.category = String(photo.category_id);

    const imageWrapper = document.createElement("div");
    imageWrapper.className = "work-image";

    const image = document.createElement("img");
    image.src = photo.image_url;
    image.alt = photo.title || "Makeup portfolio photo";
    image.loading = "lazy";

    const caption = document.createElement("div");
    caption.className = "work-caption";

    const details = document.createElement("div");

    const title = document.createElement("h3");
    title.textContent = photo.title || "Makeup Look";

    const description = document.createElement("p");
    description.textContent = photo.description || (category ? category.name : "");

    const arrow = document.createElement("span");
    arrow.textContent = "↗";

    details.appendChild(title);
    details.appendChild(description);
    caption.appendChild(details);
    caption.appendChild(arrow);
    imageWrapper.appendChild(image);
    card.appendChild(imageWrapper);
    card.appendChild(caption);

    gallery.appendChild(card);
  });

  filters.querySelectorAll(".filter").forEach(button => {
    button.addEventListener("click", () => {
      filters.querySelectorAll(".filter").forEach(item => {
        item.classList.toggle("active", item === button);
      });

      const selected = button.dataset.filter;

      gallery.querySelectorAll(".work-card").forEach(card => {
        card.classList.toggle(
          "hidden",
          selected !== "all" && card.dataset.category !== selected
        );
      });
    });
  });
}

loadPublicGallery();
