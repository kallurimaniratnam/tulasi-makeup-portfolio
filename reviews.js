
const reviewForm = document.getElementById("reviewForm");
const reviewList = document.getElementById("reviewList");
const reviewMessage = document.getElementById("reviewMessage");

async function checkReviewAdmin() {
  const { data } = await supabaseClient.auth.getSession();
  const user = data.session?.user;

  if (!user || user.id !== ADMIN_UID) {
    window.location.href = "admin.html";
    return false;
  }

  return true;
}

async function loadReviews() {
  reviewList.textContent = "Loading reviews...";

  const { data, error } = await supabaseClient
    .from("reviews")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    reviewList.textContent = "Could not load reviews: " + error.message;
    return;
  }

  reviewList.innerHTML = "";

  if (!data || data.length === 0) {
    reviewList.textContent = "No reviews added yet.";
    return;
  }

  data.forEach(function (review) {
    const item = document.createElement("div");
    item.className = "review-item";

    const name = document.createElement("h4");
    name.textContent = review.customer_name;

    const stars = document.createElement("div");
    stars.className = "review-stars";
    stars.textContent = "★".repeat(review.rating);

    const message = document.createElement("p");
    message.textContent = review.review_text;

    const actions = document.createElement("div");
actions.className = "review-actions";

const editButton = document.createElement("button");
editButton.textContent = "Edit";
editButton.className = "review-edit-btn";

editButton.addEventListener("click", async function () {
  const newName = prompt("Customer name:", review.customer_name);
  if (newName === null) return;

  const newText = prompt("Customer review:", review.review_text);
  if (newText === null) return;

  const newRating = prompt("Rating (1 to 5):", review.rating);
  if (newRating === null) return;

  const ratingNumber = Number(newRating);

  if (!newName.trim() || !newText.trim() ||
      !Number.isInteger(ratingNumber) ||
      ratingNumber < 1 || ratingNumber > 5) {
    reviewMessage.textContent = "Please enter valid review details.";
    return;
  }

  const { error } = await supabaseClient
    .from("reviews")
    .update({
      customer_name: newName.trim(),
      review_text: newText.trim(),
      rating: ratingNumber
    })
    .eq("id", review.id);

  if (error) {
    reviewMessage.textContent = "Could not update review: " + error.message;
    return;
  }

  reviewMessage.textContent = "Review updated successfully!";
  await loadReviews();
});

const deleteButton = document.createElement("button");
deleteButton.textContent = "Delete";
deleteButton.className = "review-delete-btn";

deleteButton.addEventListener("click", async function () {
  if (!confirm("Are you sure you want to delete this review?")) return;

  const { error } = await supabaseClient
    .from("reviews")
    .delete()
    .eq("id", review.id);

  if (error) {
    reviewMessage.textContent = "Could not delete review: " + error.message;
    return;
  }

  reviewMessage.textContent = "Review deleted successfully!";
  await loadReviews();
});

actions.appendChild(editButton);
actions.appendChild(deleteButton);

item.appendChild(name);
item.appendChild(stars);
item.appendChild(message);
item.appendChild(actions);

reviewList.appendChild(item);
  });
}

reviewForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const customerName = document.getElementById("customerName").value.trim();
  const reviewText = document.getElementById("reviewText").value.trim();
  const rating = Number(document.getElementById("reviewRating").value);

  if (!customerName || !reviewText || rating < 1 || rating > 5) {
    reviewMessage.textContent = "Please fill in all fields correctly.";
    return;
  }

  reviewMessage.textContent = "Adding review...";

  const { error } = await supabaseClient
    .from("reviews")
    .insert([{
      customer_name: customerName,
      review_text: reviewText,
      rating: rating
    }]);

  if (error) {
    reviewMessage.textContent = "Could not add review: " + error.message;
    return;
  }

  reviewMessage.textContent = "Review added successfully!";
  reviewForm.reset();

  await loadReviews();
});

async function startReviewsPage() {
  const allowed = await checkReviewAdmin();

  if (!allowed) return;

  await loadReviews();
}

startReviewsPage();
