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
const basePrices = {'Small car':80, 'Mid-size SUV':90, 'Large SUV':100};
function refresh() {
  message.hidden = true;
  submit.hidden = false;
  const multiplier = poster.checked ? 0.75 : 1;
  if (discount) {
    discount.checked = poster.checked;
    byId('offer').hidden = !poster.checked;
  }
  rates.forEach(rate => {
    rate.querySelector('strong').textContent = money(Number(rate.dataset.price) * multiplier);
    if (rate.dataset.size === size.value) rate.setAttribute('aria-current','true');
    else rate.removeAttribute('aria-current');
  });
  const price = basePrices[size.value];
  byId('estimate').textContent = price
    ? 'Estimated full valet ' + money(price * multiplier) + (poster.checked ? ' with poster.' : '.') + ' Extras quoted separately.'
    : 'We’ll confirm your price by message.';
}
discount?.addEventListener('change', () => {
  poster.checked = discount.checked;
  refresh();
});
rates.forEach(rate => rate.addEventListener('click', () => {
  size.value = rate.dataset.size;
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
  const category = size.value === 'Not sure' ? '' : ' (' + size.value.toLowerCase().replace('suv', 'SUV') + ')';
  draft.value = [
    'Hi Pure Wash, could I book a full valet for my ' + vehicle + category + ' in ' + location + '?',
    poster.checked ? 'I have a first-wash poster. Can I use the 25% discount?' : '',
    byId('notes').value.trim(),
    'Please confirm the price and your next available date. Thanks!'
  ].filter(Boolean).join('\n');
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  byId('text-link').href = 'sms:+447721562658' + (apple ? '&' : '?') + 'body=' + encodeURIComponent(draft.value);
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
