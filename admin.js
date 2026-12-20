
const SUPABASE_URL = "https://ybxqjseosdtpglncozpm.supabase.co";
const SUPABASE_KEY = "sb_publishable_UIPDzabpDuf6cym9ZIc7vQ_SKtwUafm";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

const ADMIN_UID = "15ebc0e2-1bc1-4062-9735-2e5eec4edb2a";

// LOGIN PAGE
const loginForm = document.getElementById("loginForm");

if (loginForm) {
  const message = document.getElementById("message");

  loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    message.textContent = "Logging in...";

    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      message.textContent = error.message;
      message.style.color = "red";
      return;
    }

    if (data.user.id !== ADMIN_UID) {
      await supabaseClient.auth.signOut();
      message.textContent = "Access denied. Admin only.";
      message.style.color = "red";
      return;
    }

    window.location.href = "dashboard.html";
  });
}

// DASHBOARD PAGE
if (document.getElementById("logoutBtn")) {
  async function checkAdmin() {
    const { data } = await supabaseClient.auth.getSession();
    const user = data.session?.user;

    if (!user || user.id !== ADMIN_UID) {
      await supabaseClient.auth.signOut();
      window.location.href = "admin.html";
    }
  }

  checkAdmin();

  document.getElementById("logoutBtn").addEventListener("click", async function () {
    await supabaseClient.auth.signOut();
    window.location.href = "admin.html";
  });
}
