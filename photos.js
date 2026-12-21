const BUCKET_NAME = "portfolio-images";

const photoForm = document.getElementById("photoForm");
const photoGallery = document.getElementById("photoGallery");
const photoCategory = document.getElementById("photoCategory");
const uploadMessage = document.getElementById("uploadMessage");

let categories = [];
let editingPhoto = null;

async function checkPhotoAdmin() {
  const { data, error } = await supabaseClient.auth.getUser();

  if (error || !data.user || data.user.id !== ADMIN_UID) {
    await supabaseClient.auth.signOut();
    window.location.href = "admin.html";
    return false;
  }

  return true;
}

async function loadCategories() {
  const { data, error } = await supabaseClient
    .from("categories")
    .select("*")
    .order("id");

  if (error) {
    uploadMessage.textContent = "Could not load categories: " + error.message;
    uploadMessage.style.color = "red";
    return;
  }

  categories = data || [];

  photoCategory.innerHTML = '<option value="">Select a category</option>';

  categories.forEach(function (category) {
    const option = document.createElement("option");
    option.value = category.id;
    option.textContent = category.name;
    photoCategory.appendChild(option);
  });
}

async function loadPhotos() {
  photoGallery.textContent = "Loading photos...";

  const { data, error } = await supabaseClient
    .from("portfolio_images")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    photoGallery.textContent = "Could not load photos: " + error.message;
    return;
  }

  photoGallery.innerHTML = "";

  if (!data || data.length === 0) {
    photoGallery.textContent = "No photos uploaded yet.";
    return;
  }

  data.forEach(function (photo) {
    const card = document.createElement("div");
    card.className = "photo-card";

    const image = document.createElement("img");
    image.src = photo.image_url;
    image.alt = photo.title || "Portfolio photo";

    const title = document.createElement("h3");
    title.textContent = photo.title || "Untitled";

    const description = document.createElement("p");
    description.textContent = photo.description || "";

    const category = categories.find(function (item) {
      return String(item.id) === String(photo.category_id);
    });

    const categoryText = document.createElement("p");
    categoryText.textContent = category ? category.name : "Uncategorised";


const editButton = document.createElement("button");
editButton.textContent = "Edit Photo";
editButton.className = "edit-btn";

editButton.addEventListener("click", function () {
  startEditPhoto(photo);
});


    const deleteButton = document.createElement("button");
    deleteButton.textContent = "Delete Photo";
    deleteButton.className = "delete-btn";

    deleteButton.addEventListener("click", function () {
      deletePhoto(photo);
    });

    card.appendChild(image);
    card.appendChild(title);
    card.appendChild(description);
    card.appendChild(categoryText);
card.appendChild(editButton);
card.appendChild(deleteButton);

    photoGallery.appendChild(card);
  });
}

photoForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const file = document.getElementById("photoFile").files[0];
  const title = document.getElementById("photoTitle").value.trim();
  const description = document.getElementById("photoDescription").value.trim();
  const categoryId = photoCategory.value;

  if (!file || !categoryId) {
    uploadMessage.textContent = "Please select a photo and category.";
    uploadMessage.style.color = "red";
    return;
  }

  if (!file.type.startsWith("image/")) {
    uploadMessage.textContent = "Please select an image file.";
    uploadMessage.style.color = "red";
    return;
  }

  if (file.size > 10 * 1024 * 1024) {
    uploadMessage.textContent = "Image must be smaller than 10 MB.";
    uploadMessage.style.color = "red";
    return;
  }

  uploadMessage.textContent = "Uploading photo...";
  uploadMessage.style.color = "#c85f83";

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const filePath = Date.now() + "-" + safeName;

  const { error: uploadError } = await supabaseClient.storage
    .from(BUCKET_NAME)
    .upload(filePath, file);

  if (uploadError) {
    uploadMessage.textContent = "Upload failed: " + uploadError.message;
    uploadMessage.style.color = "red";
    return;
  }

  const { data: publicData } = supabaseClient.storage
    .from(BUCKET_NAME)
    .getPublicUrl(filePath);

  const { error: insertError } = await supabaseClient
    .from("portfolio_images")
    .insert([{
      image_url: publicData.publicUrl,
      category_id: Number(categoryId),
      title: title,
      description: description
    }]);

  if (insertError) {
    await supabaseClient.storage.from(BUCKET_NAME).remove([filePath]);

    uploadMessage.textContent = "Could not save photo details: " + insertError.message;
    uploadMessage.style.color = "red";
    return;
  }

  uploadMessage.textContent = "Photo uploaded successfully!";
  uploadMessage.style.color = "green";

  photoForm.reset();
  await loadPhotos();
});


async function deletePhoto(photo) {
  const confirmed = confirm(
    "Are you sure you want to delete this photo? This cannot be undone."
  );

  if (!confirmed) return;

  const marker = "/object/public/" + BUCKET_NAME + "/";
  const imageUrl = photo.image_url;
  const markerIndex = imageUrl.indexOf(marker);

  if (markerIndex === -1) {
    alert("Could not identify the stored photo file. Nothing was deleted.");
    return;
  }

  const filePath = decodeURIComponent(
    imageUrl.substring(markerIndex + marker.length)
  );

  // First, delete the database record.
  const { error: databaseError } = await supabaseClient
    .from("portfolio_images")
    .delete()
    .eq("id", photo.id);

  if (databaseError) {
    alert("Could not delete photo: " + databaseError.message);
    return;
  }

  // Then, remove the image from Storage.
  const { error: storageError } = await supabaseClient.storage
    .from(BUCKET_NAME)
    .remove([filePath]);

  if (storageError) {
    alert(
      "Photo record deleted successfully, but its Storage file could not be deleted. Please check Supabase Storage. " +
      storageError.message
    );
    await loadPhotos();
    return;
  }

  alert("Photo deleted successfully!");

  await loadPhotos();
}


function startEditPhoto(photo) {
  editingPhoto = photo;

  document.getElementById("editPhotoTitle").value = photo.title || "";
  document.getElementById("editPhotoDescription").value = photo.description || "";

  const editCategory = document.getElementById("editPhotoCategory");

  editCategory.innerHTML = '<option value="">Select a category</option>';

  categories.forEach(function (category) {
    const option = document.createElement("option");
    option.value = category.id;
    option.textContent = category.name;
    editCategory.appendChild(option);
  });

  editCategory.value = String(photo.category_id);

  document.getElementById("replacePhotoFile").value = "";
  document.getElementById("editMessage").textContent = "";

  const editCard = document.getElementById("editCard");
  editCard.hidden = false;
  editCard.scrollIntoView({ behavior: "smooth" });
}

document.getElementById("cancelEditBtn").addEventListener("click", function () {
  editingPhoto = null;
  document.getElementById("editPhotoForm").reset();
  document.getElementById("editCard").hidden = true;
});

document.getElementById("editPhotoForm").addEventListener("submit", async function (event) {
  event.preventDefault();

  if (!editingPhoto) return;

  const message = document.getElementById("editMessage");
  const title = document.getElementById("editPhotoTitle").value.trim();
  const description = document.getElementById("editPhotoDescription").value.trim();
  const categoryId = document.getElementById("editPhotoCategory").value;
  const newFile = document.getElementById("replacePhotoFile").files[0];

  if (!categoryId) {
    message.textContent = "Please select a category.";
    return;
  }

  if (newFile && !newFile.type.startsWith("image/")) {
    message.textContent = "Please select an image file.";
    return;
  }

  if (newFile && newFile.size > 10 * 1024 * 1024) {
    message.textContent = "Image must be smaller than 10 MB.";
    return;
  }

  message.textContent = "Saving changes...";

  let newImageUrl = editingPhoto.image_url;
  let newFilePath = null;

  if (newFile) {
    const safeName = newFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    newFilePath = Date.now() + "-" + safeName;

    const { error: uploadError } = await supabaseClient.storage
      .from(BUCKET_NAME)
      .upload(newFilePath, newFile);

    if (uploadError) {
      message.textContent = "Image upload failed: " + uploadError.message;
      return;
    }

    const { data: publicData } = supabaseClient.storage
      .from(BUCKET_NAME)
      .getPublicUrl(newFilePath);

    newImageUrl = publicData.publicUrl;
  }

  const { error: updateError } = await supabaseClient
    .from("portfolio_images")
    .update({
      title: title,
      description: description,
      category_id: Number(categoryId),
      image_url: newImageUrl
    })
    .eq("id", editingPhoto.id);

  if (updateError) {
    if (newFilePath) {
      await supabaseClient.storage.from(BUCKET_NAME).remove([newFilePath]);
    }

    message.textContent = "Could not save changes: " + updateError.message;
    return;
  }

  if (newFile) {
    const marker = "/object/public/" + BUCKET_NAME + "/";
    const oldUrl = editingPhoto.image_url;
    const markerIndex = oldUrl.indexOf(marker);

    if (markerIndex !== -1) {
      const oldPath = decodeURIComponent(
        oldUrl.substring(markerIndex + marker.length)
      );

      const { error: deleteError } = await supabaseClient.storage
        .from(BUCKET_NAME)
        .remove([oldPath]);

      if (deleteError) {
        message.textContent = "Changes saved, but the old image could not be deleted: " + deleteError.message;
        return;
      }
    }
  }

  message.textContent = "Photo updated successfully!";

  editingPhoto = null;
  document.getElementById("editPhotoForm").reset();

  await loadPhotos();
});


async function startPhotoPage() {
  const allowed = await checkPhotoAdmin();

  if (!allowed) return;

  await loadCategories();
  await loadPhotos();
}

startPhotoPage();
