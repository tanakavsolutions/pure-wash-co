// Use only the public inline form ID from EmailOctopus. No API keys in site files.
(() => {
  const formId = '8e89ce72-03aa-11f2-89d0-053da72aac38';
  const seenKey = 'purewash:first-wash-15:shown';
  function hasSeenOffer() {
    try { return localStorage.getItem(seenKey) === '1'; }
    catch { return false; }
  }
  function rememberOffer() {
    try { localStorage.setItem(seenKey, '1'); }
    catch { /* Manual access still works when storage is disabled. */ }
  }
  const redeemedLink = new URLSearchParams(location.search).get('via') === 'welcome';
  if (redeemedLink) {
    rememberOffer();
    const check = document.createElement('label');
    check.className = 'check';
    check.innerHTML = '<input type="checkbox" id="voucher" checked> I have a £15 first-wash voucher to show when booking';
    document.getElementById('estimate').before(check);
    const voucher = check.querySelector('input');
    const poster = document.getElementById('poster');
    const service = document.getElementById('package');
    function syncEligibility() {
      check.hidden = service.selectedOptions[0].text === 'Pure Maintenance';
      voucher.disabled = check.hidden;
    }
    service.addEventListener('change',syncEligibility);
    document.querySelectorAll('[data-package]').forEach(link => link.addEventListener('click',syncEligibility));
    window.addEventListener('pageshow',syncEligibility);
    syncEligibility();
    voucher.checked = !poster.checked;
    poster.addEventListener('input', () => { if (poster.checked) voucher.checked = false; });
    document.getElementById('discount')?.addEventListener('change',()=>{if(poster.checked) voucher.checked=false;});
    voucher.addEventListener('change',()=> {
      if (voucher.checked) {
        poster.checked = false;
        poster.dispatchEvent(new Event('input',{bubbles:true}));
      }
    });
    return;
  }
  if (!window.HTMLDialogElement) return;
  const strip = document.querySelector('.pw-strip');
  strip.hidden = false;
  const box = document.createElement('dialog');
  box.id = 'pw-join';
  box.setAttribute('aria-labelledby','pw-title');
  box.setAttribute('aria-describedby','pw-explain');
  box.innerHTML = `
    <div class="pw-photo"><span><img src="assets/drop.svg" width="22" alt="">Pure Wash Co</span>
      <button type="button" class="pw-close" aria-label="Close email offer">×</button>
    </div>
    <div class="pw-content">
      <h2 id="pw-title"><em>Save £15 off</em><br>your first wash</h2>
      <p id="pw-explain">Join Pure Wash Co’s email list for local offers and available appointments. Confirm your email to get your voucher.</p>
      <div id="pw-embed"></div>
      <p class="pw-small">First-time customers only. One voucher per customer. Book within 30 days. Can’t be combined with other offers.</p>
      <p class="pw-small">Unsubscribe anytime. <a href="email-privacy.html" target="_blank" rel="noopener">Email privacy</a></p>
      <p class="pw-small">Protected by reCAPTCHA. Google’s <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">Privacy Policy</a> and <a href="https://policies.google.com/terms" target="_blank" rel="noopener">Terms of Service</a> apply.</p>
    </div>`;
  document.body.append(box);
  const embed = box.querySelector('#pw-embed');
  function mount() {
    if (embed.childElementCount) return;
    const status = document.createElement('p');
    status.setAttribute('role','status');
    status.textContent = 'Loading signup form…';
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://eomail5.com/form/' + encodeURIComponent(formId) + '.js';
    script.dataset.form = formId;
    const watch = new MutationObserver(() => {
      if (embed.querySelector('form,iframe')) { status.remove(); watch.disconnect(); }
    });
    watch.observe(embed,{childList:true,subtree:true});
    function unavailable() {
      if (status.isConnected) status.textContent = 'The form hasn’t loaded. Please refresh or try again later. You can still book without signing up.';
    }
    script.onerror = unavailable;
    setTimeout(unavailable,10000);
    embed.append(status,script);
  }
  // Count only time in a visible tab. Manual opening also counts as a view.
  let remaining = 10000;
  let started;
  let timer;
  let finished = false;
  function cancelAutoOpen() {
    finished = true;
    clearTimeout(timer);
    document.removeEventListener('visibilitychange', schedule);
  }
  function openOffer() {
    cancelAutoOpen();
    if (box.open) return;
    box.showModal();
    mount();
    rememberOffer();
  }
  function schedule() {
    if (finished || hasSeenOffer()) return cancelAutoOpen();
    if (document.hidden) {
      if (timer !== undefined) {
        clearTimeout(timer);
        timer = undefined;
        remaining = Math.max(0, remaining - (performance.now() - started));
      }
      return;
    }
    started = performance.now();
    timer = setTimeout(() => {
      cancelAutoOpen();
      if (hasSeenOffer() || document.hidden || document.querySelector('dialog[open]') ||
          document.activeElement.matches('input,textarea,select,[contenteditable]') ||
          document.getElementById('poster').checked || location.hash === '#enquire') return;
      openOffer();
    }, remaining);
  }
  document.querySelectorAll('[data-join]').forEach(button => {
    button.hidden = false;
    button.setAttribute('aria-haspopup','dialog');
    button.setAttribute('aria-controls',box.id);
    button.onclick = openOffer;
  });
  box.querySelector('.pw-close').onclick = () => box.close();
  box.onclick = event => {
    const r = box.getBoundingClientRect();
    if (event.target === box && (event.clientX < r.left || event.clientX > r.right ||
      event.clientY < r.top || event.clientY > r.bottom)) box.close();
  };
  document.getElementById('booking').addEventListener('focusin', cancelAutoOpen, {once:true});
  document.getElementById('discount')?.addEventListener('input', cancelAutoOpen, {once:true});
  document.addEventListener('click', event => {
    if (event.target.closest('a[href="#enquire"]')) cancelAutoOpen();
  });
  document.addEventListener('visibilitychange', schedule);
  schedule();
})();
