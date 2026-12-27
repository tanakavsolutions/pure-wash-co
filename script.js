const byId = id => document.getElementById(id);
byId("year").textContent = new Date().getFullYear();

const panel = document.querySelector("dialog");
document.querySelectorAll("[data-detail]").forEach(point => {
  point.addEventListener("click", () => {
    const service = byId(point.dataset.detail);
    byId("feature-title").textContent = service.querySelector("h2").textContent;
    panel.querySelector("p").textContent = Array.from(service.querySelectorAll("p"), p => p.textContent).join(" ");
    panel.showModal();
  });
});
panel.querySelector("a").addEventListener("click", () => panel.close());
panel.addEventListener("click", event => {
  if (event.target !== panel) return;
  const bounds = panel.getBoundingClientRect();
  if (event.clientY < bounds.top || event.clientY > bounds.bottom ||
      event.clientX < bounds.left || event.clientX > bounds.right) panel.close();
});

const form = byId("booking");
const size = byId("size");
const rates = document.querySelectorAll("[data-size]");
const message = byId("message");
const draft = byId("draft");
const statusLine = message.querySelector("[role=status]");
const instructions = statusLine.textContent;
const submit = form.querySelector("[type=submit]");
function resetMessage() {
  message.hidden = true;
  submit.hidden = false;
  rates.forEach(rate => {
    if (rate.dataset.size === size.value) rate.setAttribute("aria-current", "true");
    else rate.removeAttribute("aria-current");
  });
}
rates.forEach(rate => rate.addEventListener("click", () => {
  size.value = rate.dataset.size;
  resetMessage();
}));
form.addEventListener("input", resetMessage);
form.addEventListener("submit", event => {
  event.preventDefault();
  const vehicle = byId("car").value.trim();
  const postcode = byId("postcode").value.trim().toUpperCase();
  const category = size.value === "Not sure" ? "" : " (" + size.value.toLowerCase().replace("suv", "SUV") + ")";
  draft.value = [
    "Hi Pure Wash, could I book a full valet for my " + vehicle + category + " in " + postcode + "?",
    byId("notes").value.trim(),
    "Please confirm the price and your next available date. Thanks!"
  ].filter(Boolean).join("\n");
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  byId("text-link").href = "sms:+447721562658" + (apple ? "&" : "?") + "body=" + encodeURIComponent(draft.value);
  statusLine.textContent = instructions;
  submit.hidden = true;
  message.hidden = false;
  draft.focus({preventScroll:true});
  message.scrollIntoView({block:"nearest"});
});
byId("copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(draft.value);
    statusLine.textContent = "Copied. Paste into a text to 07721 562658 or a Facebook message.";
  } catch {
    draft.focus();
    draft.select();
    statusLine.textContent = "Select Copy on your device, then paste into a message.";
  }
});
