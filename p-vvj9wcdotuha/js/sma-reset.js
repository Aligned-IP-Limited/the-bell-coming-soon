(() => {
  const cloud = window.BELL_CLOUD;
  const params = new URLSearchParams(location.hash.replace(/^#/, ""));
  const query = new URLSearchParams(location.search);
  const token = params.get("access_token") || "";
  const type = params.get("type") || "";
  const linkError = params.get("error_description") || query.get("error_description") || "";

  window.addEventListener("hashchange", () => {
    if (location.hash.includes("access_token=")) location.reload();
  });

  const requestBox = document.getElementById("reset-request");
  const setBox = document.getElementById("reset-set");
  const requestNotice = document.getElementById("request-notice");
  const setNotice = document.getElementById("set-notice");

  if (token && (type === "recovery" || type === "invite" || type === "magiclink" || !type)) {
    requestBox.hidden = true;
    setBox.hidden = false;
    history.replaceState(null, "", location.pathname);
  } else if (linkError) {
    requestNotice.textContent = "That reset link has expired or was already used. Please send a new one.";
  }

  document.addEventListener("click", (event) => {
    const eye = event.target.closest("[data-eye]");
    if (!eye) return;
    const field = document.getElementById(eye.getAttribute("data-eye"));
    if (!field) return;
    const show = field.type === "password";
    field.type = show ? "text" : "password";
    eye.setAttribute("aria-pressed", show ? "true" : "false");
    eye.setAttribute("aria-label", show ? "Hide password" : "Show password");
    eye.setAttribute("title", show ? "Hide password" : "Show password");
    eye.querySelector(".sma-eye-open").toggleAttribute("hidden", show);
    eye.querySelector(".sma-eye-closed").toggleAttribute("hidden", !show);
  });

  document.getElementById("request-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = event.target.querySelector("button[type=submit]");
    button.disabled = true;
    requestNotice.textContent = "Sending…";
    const result = await cloud.sendPasswordReset(document.getElementById("reset-email").value);
    requestNotice.textContent = result.message;
    button.disabled = false;
  });

  document.getElementById("set-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const a = document.getElementById("new-password").value;
    const b = document.getElementById("confirm-password").value;
    if (!a || a.length < 8) { setNotice.textContent = "Please use at least 8 characters."; return; }
    if (a !== b) { setNotice.textContent = "The two passwords do not match."; return; }
    const button = event.target.querySelector("button[type=submit]");
    button.disabled = true;
    setNotice.textContent = "Saving…";
    const result = await cloud.setPasswordWithToken(token, a);
    setNotice.textContent = result.message;
    if (result.ok) {
      document.getElementById("new-password").value = "";
      document.getElementById("confirm-password").value = "";
      setNotice.innerHTML = "";
      setNotice.textContent = result.message + " ";
      const link = document.createElement("a");
      link.href = "sma.html";
      link.textContent = "Go to SMA sign-in";
      setNotice.appendChild(link);
    } else {
      button.disabled = false;
    }
  });
})();
