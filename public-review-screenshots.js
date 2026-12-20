const SCREENSHOTS_URL = "https://ybxqjseosdtpglncozpm.supabase.co";
const SCREENSHOTS_KEY = "sb_publishable_UIPDzabpDuf6cym9ZIc7vQ_SKtwUafm";

const publicScreenshotsSupabase = window.supabase.createClient(
  SCREENSHOTS_URL,
  SCREENSHOTS_KEY
);

async function loadPublicReviewScreenshots() {
  const gallery = document.getElementById("publicReviewScreenshots");

  if (!gallery) return;

  const { data: screenshots, error } = await publicScreenshotsSupabase
    .from("review_screenshots")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    gallery.textContent = "Customer messages could not be loaded.";
    console.error(error);
    return;
  }

  gallery.innerHTML = "";

  if (!screenshots || screenshots.length === 0) {
    gallery.textContent = "Customer messages will appear here soon.";
    return;
  }

  screenshots.forEach(screenshot => {
    const card = document.createElement("div");
    card.className = "public-screenshot-card";

    const image = document.createElement("img");
    image.src = screenshot.image_url;
    image.alt = screenshot.title || "Customer review screenshot";
    image.loading = "lazy";

    const title = document.createElement("h3");
    title.textContent = screenshot.title || "Customer Love";

    card.appendChild(image);
    card.appendChild(title);

    gallery.appendChild(card);
  });
}

loadPublicReviewScreenshots();