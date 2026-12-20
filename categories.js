
const categoryForm = document.getElementById("categoryForm");
const categoryName = document.getElementById("categoryName");
const categoryList = document.getElementById("categoryList");
const categoryMessage = document.getElementById("categoryMessage");

async function checkCategoryAdmin() {
  const { data } = await supabaseClient.auth.getSession();
  const user = data.session?.user;

  if (!user || user.id !== ADMIN_UID) {
    window.location.href = "admin.html";
    return false;
  }

  return true;
}

async function loadCategories() {
  categoryList.textContent = "Loading categories...";

  const { data, error } = await supabaseClient
    .from("categories")
    .select("*")
    .order("id");

  if (error) {
    categoryList.textContent = "Could not load categories: " + error.message;
    return;
  }

  categoryList.innerHTML = "";

  if (!data || data.length === 0) {
    categoryList.textContent = "No categories found.";
    return;
  }

  data.forEach(function (category) {
  const item = document.createElement("div");
  item.className = "category-item";

  const name = document.createElement("span");
  name.textContent = category.name;

const editButton = document.createElement("button");
editButton.textContent = "Edit";
editButton.className = "edit-btn";

editButton.addEventListener("click", async function () {
  const newName = prompt("Enter the new category name:", category.name);

  if (!newName || !newName.trim()) return;

  const { error } = await supabaseClient
    .from("categories")
    .update({ name: newName.trim() })
    .eq("id", category.id);

  if (error) {
    categoryMessage.textContent = "Could not update category: " + error.message;
    return;
  }

  categoryMessage.textContent = "Category updated successfully!";
  await loadCategories();
});

  const deleteButton = document.createElement("button");
  deleteButton.textContent = "Delete";
  deleteButton.className = "delete-btn";

  deleteButton.addEventListener("click", async function () {
    const confirmDelete = confirm(
      "Are you sure you want to delete " + category.name + "?"
    );

    if (!confirmDelete) return;

    // Check whether this category has photos
    const { count, error: checkError } = await supabaseClient
      .from("portfolio_images")
      .select("*", { count: "exact", head: true })
      .eq("category_id", category.id);

    if (checkError) {
      categoryMessage.textContent = "Could not check photos: " + checkError.message;
      return;
    }

    if (count > 0) {
      categoryMessage.textContent =
        "Cannot delete this category because it contains " + count + " photo(s). Move those photos first.";
      return;
    }

    const { error } = await supabaseClient
      .from("categories")
      .delete()
      .eq("id", category.id);

    if (error) {
      categoryMessage.textContent = "Could not delete category: " + error.message;
      return;
    }

    categoryMessage.textContent = "Category deleted successfully!";
    await loadCategories();
  });

  item.appendChild(name);

const actions = document.createElement("div");
actions.className = "category-actions";

actions.appendChild(editButton);
actions.appendChild(deleteButton);

item.appendChild(actions);
  categoryList.appendChild(item);
});
}

categoryForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const name = categoryName.value.trim();

  if (!name) {
    categoryMessage.textContent = "Please enter a category name.";
    return;
  }

  categoryMessage.textContent = "Adding category...";

  const { error } = await supabaseClient
    .from("categories")
    .insert([{ name: name }]);

  if (error) {
    categoryMessage.textContent = "Could not add category: " + error.message;
    return;
  }

  categoryMessage.textContent = "Category added successfully!";
  categoryForm.reset();

  await loadCategories();
});

async function startCategoryPage() {
  const allowed = await checkCategoryAdmin();

  if (!allowed) return;

  await loadCategories();
}

startCategoryPage();
