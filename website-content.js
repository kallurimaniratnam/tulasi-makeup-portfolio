
const contentForm = document.getElementById("contentForm");
const contentMessage = document.getElementById("contentMessage");

async function loadWebsiteContent() {
  const { data, error } = await supabaseClient
    .from("website_content")
    .select("*")
    .eq("id", 1)
    .single();

  if (error) {
    contentMessage.textContent = "Could not load content: " + error.message;
    contentMessage.style.color = "red";
    return;
  }

  document.getElementById("artistName").value = data.artist_name || "";
  document.getElementById("introduction").value = data.introduction || "";
  document.getElementById("experience").value = data.experience || "";
  document.getElementById("locations").value = data.locations || "";
}

contentForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  contentMessage.textContent = "Saving...";
  contentMessage.style.color = "#c85f83";

  const { error } = await supabaseClient
    .from("website_content")
    .update({
      artist_name: document.getElementById("artistName").value.trim(),
      introduction: document.getElementById("introduction").value.trim(),
      experience: document.getElementById("experience").value.trim(),
      locations: document.getElementById("locations").value.trim(),
      updated_at: new Date().toISOString()
    })
    .eq("id", 1);

  if (error) {
    contentMessage.textContent = "Save failed: " + error.message;
    contentMessage.style.color = "red";
    return;
  }

  contentMessage.textContent = "Introduction saved successfully! ♡";
  contentMessage.style.color = "green";
});

async function startWebsiteContent() {
  const { data, error } = await supabaseClient.auth.getUser();

  if (error || !data.user || data.user.id !== ADMIN_UID) {
    await supabaseClient.auth.signOut();
    window.location.href = "admin.html";
    return;
  }

  await loadWebsiteContent();
}

startWebsiteContent();



// FEATURED PHOTOS

const featuredPhotoList = document.getElementById("featuredPhotoList");
const saveFeaturedBtn = document.getElementById("saveFeaturedBtn");
const featuredMessage = document.getElementById("featuredMessage");

async function loadFeaturedPhotos() {
  featuredPhotoList.textContent = "Loading photos...";

  const { data: photos, error: photoError } = await supabaseClient
    .from("portfolio_images")
    .select("*")
    .order("created_at", { ascending: false });

  if (photoError) {
    featuredPhotoList.textContent = "Could not load photos: " + photoError.message;
    return;
  }

  const { data: selectedPhotos, error: selectedError } = await supabaseClient
    .from("featured_photos")
    .select("photo_id");

  if (selectedError) {
    featuredPhotoList.textContent = "Could not load featured photos: " + selectedError.message;
    return;
  }

  const selectedIds = (selectedPhotos || []).map(item => String(item.photo_id));

  featuredPhotoList.innerHTML = "";

  if (!photos || photos.length === 0) {
    featuredPhotoList.textContent = "Upload some portfolio photos first.";
    return;
  }

  photos.forEach(photo => {
    const label = document.createElement("label");
    label.style.display = "flex";
    label.style.alignItems = "center";
    label.style.gap = "12px";
    label.style.margin = "12px 0";
    label.style.padding = "10px";
    label.style.border = "1px solid #f0d5df";
    label.style.borderRadius = "10px";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "featured-checkbox";
    checkbox.value = photo.id;
    checkbox.checked = selectedIds.includes(String(photo.id));

    const image = document.createElement("img");
    image.src = photo.image_url;
    image.alt = photo.title || "Portfolio photo";
    image.style.width = "75px";
    image.style.height = "75px";
    image.style.objectFit = "cover";
    image.style.borderRadius = "8px";

    const title = document.createElement("span");
    title.textContent = photo.title || "Untitled photo";

    label.appendChild(checkbox);
    label.appendChild(image);
    label.appendChild(title);

    featuredPhotoList.appendChild(label);
  });
}


// SAVE FEATURED PHOTOS

saveFeaturedBtn.addEventListener("click", async function () {
  const checkboxes = featuredPhotoList.querySelectorAll(".featured-checkbox");

  const selectedIds = Array.from(checkboxes)
    .filter(checkbox => checkbox.checked)
    .map(checkbox => Number(checkbox.value));

  featuredMessage.textContent = "Saving...";
  featuredMessage.style.color = "#c85f83";
  saveFeaturedBtn.disabled = true;

  try {
    const { data: existing, error: fetchError } = await supabaseClient
      .from("featured_photos")
      .select("id, photo_id");

    if (fetchError) throw fetchError;

    const existingRows = existing || [];

    const rowsToAdd = selectedIds
      .filter(photoId => !existingRows.some(row => Number(row.photo_id) === photoId))
      .map((photoId, index) => ({
        photo_id: photoId,
        display_order: index
      }));

    const rowsToRemove = existingRows
      .filter(row => !selectedIds.includes(Number(row.photo_id)));

    if (rowsToAdd.length > 0) {
      const { error } = await supabaseClient
        .from("featured_photos")
        .insert(rowsToAdd);

      if (error) throw error;
    }

    for (const row of rowsToRemove) {
      const { error } = await supabaseClient
        .from("featured_photos")
        .delete()
        .eq("id", row.id);

      if (error) throw error;
    }

    // Update the display order of all selected photos.
    for (let index = 0; index < selectedIds.length; index++) {
      const { error } = await supabaseClient
        .from("featured_photos")
        .update({ display_order: index })
        .eq("photo_id", selectedIds[index]);

      if (error) throw error;
    }

    featuredMessage.textContent = "Featured photos saved successfully! ♡";
    featuredMessage.style.color = "green";

  } catch (error) {
    featuredMessage.textContent = "Save failed: " + error.message;
    featuredMessage.style.color = "red";
  }

  saveFeaturedBtn.disabled = false;
});


// Load featured photos when the page opens.
loadFeaturedPhotos();

// HOMEPAGE MAIN PHOTO

const heroPhotoList = document.getElementById("heroPhotoList");
const saveHeroPhotoBtn = document.getElementById("saveHeroPhotoBtn");
const heroPhotoMessage = document.getElementById("heroPhotoMessage");

async function loadHeroPhotos() {
  heroPhotoList.textContent = "Loading photos...";

  const { data: photos, error } = await supabaseClient
    .from("portfolio_images")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    heroPhotoList.textContent = "Could not load photos: " + error.message;
    return;
  }

  const { data: content, error: contentError } = await supabaseClient
    .from("website_content")
    .select("hero_photo_id")
    .eq("id", 1)
    .single();

  if (contentError) {
    heroPhotoList.textContent = "Could not load selected photo: " + contentError.message;
    return;
  }

  heroPhotoList.innerHTML = "";

  if (!photos || photos.length === 0) {
    heroPhotoList.textContent = "Upload some portfolio photos first.";
    return;
  }

  photos.forEach(photo => {
    const label = document.createElement("label");
    label.style.display = "flex";
    label.style.alignItems = "center";
    label.style.gap = "12px";
    label.style.margin = "12px 0";
    label.style.padding = "10px";
    label.style.border = "1px solid #f0d5df";
    label.style.borderRadius = "10px";
    label.style.cursor = "pointer";

    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = "heroPhoto";
    radio.className = "hero-photo-radio";
    radio.value = photo.id;
    radio.checked = String(photo.id) === String(content.hero_photo_id);

    const image = document.createElement("img");
    image.src = photo.image_url;
    image.alt = photo.title || "Portfolio photo";
    image.style.width = "85px";
    image.style.height = "85px";
    image.style.objectFit = "cover";
    image.style.borderRadius = "8px";

    const title = document.createElement("span");
    title.textContent = photo.title || "Untitled photo";

    label.appendChild(radio);
    label.appendChild(image);
    label.appendChild(title);

    heroPhotoList.appendChild(label);
  });
}


// SAVE HOMEPAGE MAIN PHOTO

saveHeroPhotoBtn.addEventListener("click", async function () {
  const selected = heroPhotoList.querySelector(
    'input[name="heroPhoto"]:checked'
  );

  if (!selected) {
    heroPhotoMessage.textContent = "Please select a photo first.";
    heroPhotoMessage.style.color = "red";
    return;
  }

  heroPhotoMessage.textContent = "Saving...";
  heroPhotoMessage.style.color = "#c85f83";
  saveHeroPhotoBtn.disabled = true;

  const { error } = await supabaseClient
    .from("website_content")
    .update({
      hero_photo_id: Number(selected.value),
      updated_at: new Date().toISOString()
    })
    .eq("id", 1);

  if (error) {
    heroPhotoMessage.textContent = "Save failed: " + error.message;
    heroPhotoMessage.style.color = "red";
  } else {
    heroPhotoMessage.textContent = "Homepage photo saved successfully! ♡";
    heroPhotoMessage.style.color = "green";
  }

  saveHeroPhotoBtn.disabled = false;
});

loadHeroPhotos();
