const REVIEWS_SUPABASE_URL = "https://ybxqjseosdtpglncozpm.supabase.co";
const REVIEWS_SUPABASE_KEY = "sb_publishable_UIPDzabpDuf6cym9ZIc7vQ_SKtwUafm";

const reviewsSupabase = window.supabase.createClient(
  REVIEWS_SUPABASE_URL,
  REVIEWS_SUPABASE_KEY
);

async function loadPublicReviews() {
  const reviewList = document.getElementById("publicReviewList");

  if (!reviewList) return;

  const { data: reviews, error } = await reviewsSupabase
    .from("reviews")
    .select("customer_name, review_text, rating, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    reviewList.textContent = "Customer reviews could not be loaded right now.";
    console.error(error);
    return;
  }

  reviewList.innerHTML = "";

  if (!reviews || reviews.length === 0) {
    reviewList.textContent = "Customer reviews will appear here soon.";
    return;
  }

  reviews.forEach(review => {
    const card = document.createElement("article");
    card.className = "review-card";

    const quoteMark = document.createElement("span");
    quoteMark.className = "quote-mark";
    quoteMark.textContent = "“";

    const quote = document.createElement("blockquote");
    quote.textContent = review.review_text;

    const customer = document.createElement("p");
    customer.textContent = review.customer_name;

    const stars = document.createElement("div");
    stars.className = "review-stars-public";
    stars.textContent = "★".repeat(Number(review.rating) || 0);

    card.appendChild(quoteMark);
    card.appendChild(quote);
    card.appendChild(stars);
    card.appendChild(customer);

    reviewList.appendChild(card);
  });
}

loadPublicReviews();