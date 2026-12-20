const SCREENSHOT_BUCKET = "portfolio-images";

const screenshotForm = document.getElementById("screenshotForm");
const screenshotGallery = document.getElementById("screenshotGallery");
const screenshotMessage = document.getElementById("screenshotMessage");

async function checkScreenshotAdmin() {
  const { data, error } = await supabaseClient.auth.getSession();
  const user = data.session?.user;

  if (error || !user || user.id !== ADMIN_UID) {
    await supabaseClient.auth.signOut();
    window.location.href = "admin.html";
    return false;
  }

  return true;
}

async function loadScreenshots() {
  screenshotGallery.textContent = "Loading screenshots...";

  const { data, error } = await supabaseClient
    .from("review_screenshots")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    screenshotGallery.textContent = "Could not load screenshots.";
    console.error(error);
    return;
  }

  screenshotGallery.innerHTML = "";

  if (!data || data.length === 0) {
    screenshotGallery.textContent = "No screenshots uploaded yet.";
    return;
  }

  data.forEach(screenshot => {
    const card = document.createElement("article");
    card.className = "screenshot-card";

    const image = document.createElement("img");
    image.src = screenshot.image_url;
    image.alt = screenshot.title || "Customer review screenshot";

    const title = document.createElement("h3");
    title.textContent = screenshot.title || "Customer Review";

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-screenshot";
    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", () => {
      deleteScreenshot(screenshot);
    });

    card.appendChild(image);
    card.appendChild(title);
    card.appendChild(deleteButton);

    screenshotGallery.appendChild(card);
  });
}

screenshotForm.addEventListener("submit", async function(event) {
  event.preventDefault();

  const file = document.getElementById("screenshotFile").files[0];
  const title = document.getElementById("screenshotTitle").value.trim();

  if (!file) {
    screenshotMessage.textContent = "Please choose a screenshot.";
    return;
  }

  if (!file.type.startsWith("image/")) {
    screenshotMessage.textContent = "Please select an image file.";
    return;
  }

  screenshotMessage.textContent = "Uploading screenshot...";

  const filePath = `review-screenshots/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;

  const { error: uploadError } = await supabaseClient.storage
    .from(SCREENSHOT_BUCKET)
    .upload(filePath, file);

  if (uploadError) {
    screenshotMessage.textContent = uploadError.message;
    console.error(uploadError);
    return;
  }

  const { data: urlData } = supabaseClient.storage
    .from(SCREENSHOT_BUCKET)
    .getPublicUrl(filePath);

  const { error: insertError } = await supabaseClient
    .from("review_screenshots")
    .insert({
      image_url: urlData.publicUrl,
      title: title || "Customer Review"
    });

  if (insertError) {
    await supabaseClient.storage
      .from(SCREENSHOT_BUCKET)
      .remove([filePath]);

    screenshotMessage.textContent = insertError.message;
    console.error(insertError);
    return;
  }

  screenshotMessage.textContent = "Screenshot uploaded successfully!";
  screenshotForm.reset();

  await loadScreenshots();
});

async function deleteScreenshot(screenshot) {
  if (!confirm("Are you sure you want to delete this screenshot?")) {
    return;
  }

  const marker = "/storage/v1/object/public/" + SCREENSHOT_BUCKET + "/";
  const imagePath = screenshot.image_url.split(marker)[1];

  if (!imagePath) {
    alert("Could not identify the screenshot file.");
    return;
  }

  const decodedPath = decodeURIComponent(imagePath);

  const { error: deleteError } = await supabaseClient.storage
    .from(SCREENSHOT_BUCKET)
    .remove([decodedPath]);

  if (deleteError) {
    alert(deleteError.message);
    return;
  }

  const { error } = await supabaseClient
    .from("review_screenshots")
    .delete()
    .eq("id", screenshot.id);

  if (error) {
    alert(error.message);
    return;
  }

  await loadScreenshots();
}

async function startScreenshotPage() {
  const isAdmin = await checkScreenshotAdmin();

  if (!isAdmin) return;

  await loadScreenshots();
}

startScreenshotPage();