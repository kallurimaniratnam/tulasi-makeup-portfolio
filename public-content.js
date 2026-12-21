const CONTENT_SUPABASE_URL = "https://ybxqjseosdtpglncozpm.supabase.co";
const CONTENT_SUPABASE_KEY = "sb_publishable_UIPDzabpDuf6cym9ZIc7vQ_SKtwUafm";

const contentSupabase = window.supabase.createClient(
  CONTENT_SUPABASE_URL,
  CONTENT_SUPABASE_KEY
);

async function loadPublicContent() {
  const { data, error } = await contentSupabase
    .from("website_content")
    .select("*")
    .eq("id", 1)
    .single();

  if (error) {
    console.error("Could not load website content:", error);
    return;
  }

  // Update artist name everywhere
  document.querySelectorAll("[data-artist]").forEach(element => {
    element.textContent = data.artist_name || "Tulasi Makeup Artist";
  });

  // Update introduction
  const intro = document.getElementById("artistIntroduction");
  if (intro && data.introduction) {
    const artistName = document.createElement("b");
    artistName.textContent = data.artist_name || "Tulasi Makeup Artist";

    intro.replaceChildren(
      document.createTextNode("I'm "),
      artistName,
      document.createTextNode(", " + data.introduction)
    );
  }

  // Update experience
  const experience = data.experience || "4+ Years Experience";

  const heroExperience = document.getElementById("artistExperience");
  if (heroExperience) {
    heroExperience.textContent = "Bridal Makeup Artist | " + experience;
  }

  const aboutExperience = document.getElementById("aboutExperience");
  if (aboutExperience) {
    aboutExperience.textContent = experience.toUpperCase() + " · BRIDAL SPECIALIST";
  }

  // Update locations
await loadHeroMainPhoto(data.hero_photo_id);
  const locations = data.locations || "";

  const heroLocations = document.getElementById("artistLocations");
  if (heroLocations) {
    heroLocations.textContent = "Based in " + locations;
  }

  const contactLocations = document.getElementById("contactLocations");
  if (contactLocations) {
    contactLocations.textContent = locations;
  }
}

async function loadHeroMainPhoto(heroPhotoId) {
  if (!heroPhotoId) return;

  const { data: photo, error } = await contentSupabase
    .from("portfolio_images")
    .select("image_url, title")
    .eq("id", heroPhotoId)
    .single();

  if (error) {
    console.error("Could not load homepage photo:", error);
    return;
  }

  const heroImage = document.getElementById("heroMainPhoto");

  if (heroImage && photo) {
    heroImage.src = photo.image_url;
    heroImage.alt = photo.title || "Bridal makeup by Tulasi Makeup Artist";
  }
}

loadPublicContent();