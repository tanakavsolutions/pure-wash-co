const byId = id => document.getElementById(id);
byId('year').textContent = new Date().getFullYear();

// Keep the car hotspots and the native disclosure controls in sync.
const points = document.querySelectorAll('[data-detail]');
function syncCar() {
  points.forEach(button => button.setAttribute('aria-pressed', byId(button.dataset.detail).open));
}
points.forEach(button => {
  const target = byId(button.dataset.detail);
  target.addEventListener('toggle', syncCar);
  button.addEventListener('click', () => {
    points.forEach(other => { byId(other.dataset.detail).open = other === button; });
    if (target.getBoundingClientRect().bottom > innerHeight) target.scrollIntoView({block:'nearest'});
  });
});

const lightbox = document.querySelector('dialog');
if (lightbox?.showModal) {
  const large = lightbox.querySelector('img');
  document.querySelectorAll('.photos a').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      large.src = link.href;
      large.alt = link.querySelector('img').alt;
      byId('caption').textContent = link.nextElementSibling.textContent;
      lightbox.showModal();
    });
  });
  lightbox.addEventListener('click', e => { if (e.target === lightbox) lightbox.close(); });
}

const form = byId('booking');
const size = byId('size');
const message = byId('message');
const draft = byId('draft');
const statusLine = message.querySelector('[role=status]');
const instructions = statusLine.textContent;
const submit = form.querySelector('[type=submit]');
const poster = byId('poster');
const discount = byId('discount');
const rates = document.querySelectorAll('[data-size]');
const town = byId('town');
const money = value => '£' + (Number.isInteger(value) ? value : value.toFixed(2));
const service = byId('package');
const catalog = JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)['@graph'][0].hasOfferCatalog;
const amounts = new Map(catalog.itemListElement.map(offer => [offer.itemOffered.name, offer.price]));
const full = 'Pure Full Valet';
const chosen = () => service.selectedOptions[0].text;
function estimate(name, vehicleSize) {
  const price = amounts.get(name + ' (' + vehicleSize + ')');
  if (price == null) return '';
  return money(price * (poster.checked && name === full ? 0.75 : 1));
}
function voucherSelected() {
  return byId('voucher')?.checked && !poster.checked && chosen() !== 'Pure Maintenance';
}
function bookingEstimate() {
  const price = amounts.get(chosen() + ' (' + size.value + ')');
  if (price == null) return '';
  return voucherSelected() ? money(price - 15) : estimate(chosen(), size.value);
}
function refresh() {
  message.hidden = true;
  submit.hidden = false;
  poster.closest('label').hidden = chosen() !== full;
  if (discount) {
    discount.checked = poster.checked;
    byId('offer').hidden = !poster.checked;
  }
  rates.forEach(rate => {
    const name = service.options[Number(rate.dataset.package)].text;
    const display = estimate(name, rate.dataset.size);
    rate.querySelector('strong').textContent = display;
    rate.setAttribute('aria-label', [name, rate.dataset.size, display].join(', '));
    if (rate.dataset.size === size.value && rate.dataset.package === service.value) rate.setAttribute('aria-current','true');
    else rate.removeAttribute('aria-current');
  });
  const price = bookingEstimate();
  const term = chosen() === 'Pure Maintenance' ? 'Book within four weeks of a Pure Full Valet. ' : '';
  const promo = poster.checked && chosen() === full;
  byId('estimate').textContent = term + (price
    ? 'Estimated price ' + price + (voucherSelected() ? ' with your £15 voucher, subject to confirmation.' : promo ? ' with poster. Mention any printed price below.' : '.') + ' Extras quoted separately.'
    : 'We’ll confirm your price by message.');
}
discount?.addEventListener('change', () => {
  poster.checked = discount.checked;
  refresh();
});
rates.forEach(rate => rate.addEventListener('click', () => {
  size.value = rate.dataset.size;
  service.value = rate.dataset.package;
  refresh();
}));

const search = byId('find');
if (search) {
  const groups = Array.from(document.querySelectorAll('.groups details'));
  const towns = document.querySelectorAll('[data-town]');
  const normal = text => text.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  function filterTowns() {
    const query = normal(search.value);
    const exact = query && Array.from(towns).some(link => normal(link.textContent) === query);
    let count = 0;
    groups.forEach((group, index) => {
      const groupMatch = normal(group.querySelector('summary').textContent).includes(query);
      const links = Array.from(group.querySelectorAll('a'));
      links.forEach(link => {
        const name = normal(link.textContent);
        link.hidden = exact ? name !== query : !name.includes(query) && !groupMatch;
        if (!link.hidden) count++;
      });
      group.hidden = links.every(link => link.hidden);
      group.open = query ? !group.hidden : index === 0;
    });
    byId('matches').textContent = !query ? '' : count ? count + (count === 1 ? ' place found' : ' places found') :
      'No match. Send your postcode below and we’ll check it for you.';
  }
  search.addEventListener('input', filterTowns);
  towns.forEach(link => link.addEventListener('click', () => {
    town.value = link.textContent;
    refresh();
  }));
  filterTowns();
}

form.addEventListener('input', refresh);
window.addEventListener('pageshow', refresh);
refresh();
form.addEventListener('submit', event => {
  event.preventDefault();
  const vehicle = byId('car').value.trim();
  const postcode = byId('postcode').value.trim().toUpperCase();
  const location = [town?.value.trim(), postcode].filter(Boolean).join(', ');
  const category = size.value === 'Not sure' ? '' : ' (' + size.value + ')';
  draft.value = [
    'Hi Pure Wash, could I book ' + chosen() + ' for my ' + vehicle + category + ' in ' + location + '?',
    bookingEstimate() ? 'The website estimate is ' + bookingEstimate() + (voucherSelected() ? ' including the £15 voucher' : '') + ' before extras.' : '',
    chosen() === 'Pure Maintenance' ? 'Please check that my last Full Valet qualifies for the four-week rate.' : '',
    poster.checked && chosen() === full ? 'I have a first-wash poster. Can I use the 25% discount?' : '',
    voucherSelected() ? 'I have a £15 first-wash voucher. Can you check my voucher and confirm the discounted price?' : '',
    byId('notes').value.trim(),
    'Please confirm the price and your next available date. Thanks!'
  ].filter(Boolean).join('\n');
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  byId('text-link').href = 'sms:+447721562658' + (apple ? '&' : '?') + 'body=' + encodeURIComponent(draft.value);
  const email = byId('email-link');
  if (email) {
    email.href = 'mailto:info@purewashco.uk?subject=' + encodeURIComponent('Booking enquiry – ' + chosen())
      + '&body=' + encodeURIComponent(draft.value.replace(/\n/g, '\r\n'));
  }
  statusLine.textContent = instructions;
  submit.hidden = true;
  message.hidden = false;
  draft.focus({preventScroll:true});
  message.scrollIntoView({block:'nearest'});
});
byId('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(draft.value);
    statusLine.textContent = 'Copied. Paste into a text to 07721 562658 or a Facebook message.';
  } catch {
    draft.focus();
    draft.select();
    statusLine.textContent = 'Select Copy on your device, then paste into a message.';
  }
});
