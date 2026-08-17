// ============ MERIDIAN & CO — shared behavior ============

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initSearchPanel();
  initWishlist();
  initAccordions();
  initNewsletter();
  initContactForm();
  initInquiryForm();
  initFilters();
});

/* ---------- mobile nav ---------- */
function initMobileNav(){
  const openBtn = document.querySelector('.hamburger');
  const nav = document.querySelector('.mobile-nav');
  const closeBtn = document.querySelector('.mobile-nav .close-btn');
  if(!openBtn || !nav) return;
  const links = nav.querySelectorAll('a');

  function open(){
    nav.classList.add('open');
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
  }
  function close(){
    nav.classList.remove('open');
    document.body.style.overflow = '';
    openBtn.focus();
  }
  openBtn.addEventListener('click', open);
  closeBtn.addEventListener('click', close);
  links.forEach(l => l.addEventListener('click', close));
  document.addEventListener('keydown', e => {
    if(e.key === 'Escape' && nav.classList.contains('open')) close();
  });
}

/* ---------- hero search panel ---------- */
function initSearchPanel(){
  const form = document.querySelector('.search-panel form');
  if(!form) return;
  const errorEl = form.querySelector('.search-error');
  const start = form.querySelector('[name="start-date"]');
  const end = form.querySelector('[name="end-date"]');

  form.addEventListener('submit', e => {
    e.preventDefault();
    const dest = form.querySelector('[name="destination"]').value.trim();
    let message = '';
    if(!dest) message = 'Tell us where you\u2019d like to go before searching.';
    else if(start.value && end.value && new Date(end.value) < new Date(start.value))
      message = 'Return date can\u2019t be earlier than your departure date.';

    if(message){
      errorEl.textContent = message;
      errorEl.classList.add('visible');
      return;
    }
    errorEl.classList.remove('visible');
    const params = new URLSearchParams();
    if(dest) params.set('q', dest);
    if(start.value) params.set('from', start.value);
    if(end.value) params.set('to', end.value);
    const travelers = form.querySelector('[name="travelers"]');
    if(travelers && travelers.value) params.set('travelers', travelers.value);
    const style = form.querySelector('[name="style"]');
    if(style && style.value) params.set('style', style.value);
    window.location.href = 'tours.html?' + params.toString();
  });

  if(start && end){
    start.addEventListener('change', () => { end.min = start.value; });
  }
}

/* ---------- wishlist toggle ---------- */
function initWishlist(){
  document.querySelectorAll('.wishlist-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      const pressed = btn.getAttribute('aria-pressed') === 'true';
      btn.setAttribute('aria-pressed', String(!pressed));
      showToast(!pressed ? 'Saved to your wishlist' : 'Removed from your wishlist');
    });
  });
}

/* ---------- accordion (FAQ) ---------- */
function initAccordions(){
  document.querySelectorAll('.accordion-trigger').forEach(trigger => {
    trigger.addEventListener('click', () => {
      const panel = document.getElementById(trigger.getAttribute('aria-controls'));
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      trigger.setAttribute('aria-expanded', String(!expanded));
      if(!expanded){
        panel.style.maxHeight = panel.scrollHeight + 'px';
      } else {
        panel.style.maxHeight = 0;
      }
    });
  });
}

/* ---------- newsletter ---------- */
function initNewsletter(){
  document.querySelectorAll('.newsletter').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const input = form.querySelector('input[type="email"]');
      if(!input.value || !input.value.includes('@')){
        input.focus();
        showToast('Enter a valid email address to subscribe.');
        return;
      }
      input.value = '';
      showToast('You\u2019re on the list \u2014 look out for our next dispatch.');
    });
  });
}

/* ---------- contact form ---------- */
function initContactForm(){
  const form = document.getElementById('contact-form');
  if(!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    if(!validateForm(form)) return;
    const submitBtn = form.querySelector('[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending\u2026';
    setTimeout(() => {
      form.hidden = true;
      const success = document.getElementById('contact-success');
      const ref = 'MRD-' + Math.random().toString(36).slice(2,8).toUpperCase();
      success.querySelector('.ref').textContent = ref;
      success.hidden = false;
      success.focus();
    }, 900);
  });
}

/* ---------- custom trip inquiry form ---------- */
function initInquiryForm(){
  const form = document.getElementById('inquiry-form');
  if(!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    if(!validateForm(form)) return;
    const submitBtn = form.querySelector('[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting\u2026';
    setTimeout(() => {
      form.hidden = true;
      const success = document.getElementById('inquiry-success');
      const ref = 'TRIP-' + Math.random().toString(36).slice(2,7).toUpperCase();
      success.querySelector('.ref').textContent = ref;
      success.hidden = false;
      success.focus();
    }, 900);
  });
}

function validateForm(form){
  let valid = true;
  form.querySelectorAll('[required]').forEach(input => {
    const field = input.closest('.field');
    let ok = input.value.trim().length > 0;
    if(input.type === 'email' && ok) ok = /^\S+@\S+\.\S+$/.test(input.value);
    if(!ok){ field.classList.add('error'); valid = false; }
    else field.classList.remove('error');
  });
  if(!valid){
    const firstError = form.querySelector('.field.error input, .field.error textarea, .field.error select');
    if(firstError) firstError.focus();
  }
  return valid;
}

/* ---------- toast ---------- */
let toastTimer;
function showToast(message){
  let toast = document.querySelector('.toast');
  if(!toast){
    toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  requestAnimationFrame(() => toast.classList.add('visible'));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 2800);
}

/* ---------- generic filter chips (destinations / tours pages) ---------- */
function initFilters(){
  const filterRoot = document.querySelector('[data-filter-root]');
  if(!filterRoot) return;

  const cards = Array.from(document.querySelectorAll('[data-card]'));
  const selects = Array.from(filterRoot.querySelectorAll('select[data-filter-key]'));
  const searchInput = filterRoot.querySelector('[data-filter-search]');
  const activeFiltersEl = document.querySelector('[data-active-filters]');
  const resultsCountEl = document.querySelector('[data-results-count]');
  const emptyState = document.querySelector('[data-empty-state]');
  const clearAllBtn = document.querySelector('[data-clear-filters]');
  const sortSelect = document.querySelector('[data-sort]');
  const grid = document.querySelector('[data-card-grid]');

  const state = {};

  function applyURLParams(){
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    if(q && searchInput) searchInput.value = q;
    selects.forEach(sel => {
      const key = sel.dataset.filterKey;
      if(params.get(key)) sel.value = params.get(key);
    });
  }

  function readState(){
    state.text = (searchInput?.value || '').trim().toLowerCase();
    selects.forEach(sel => {
      state[sel.dataset.filterKey] = sel.value;
    });
  }

  function renderChips(){
    if(!activeFiltersEl) return;
    activeFiltersEl.innerHTML = '';
    let any = false;
    selects.forEach(sel => {
      if(sel.value){
        any = true;
        const chip = document.createElement('span');
        chip.className = 'chip';
        chip.innerHTML = `${sel.options[sel.selectedIndex].text} <button type="button" aria-label="Remove filter">\u2715</button>`;
        chip.querySelector('button').addEventListener('click', () => { sel.value=''; update(); });
        activeFiltersEl.appendChild(chip);
      }
    });
    if(state.text){
      any = true;
      const chip = document.createElement('span');
      chip.className = 'chip';
      chip.innerHTML = `"${escapeHtml(state.text)}" <button type="button" aria-label="Clear search">\u2715</button>`;
      chip.querySelector('button').addEventListener('click', () => { searchInput.value=''; update(); });
      activeFiltersEl.appendChild(chip);
    }
    if(clearAllBtn) clearAllBtn.style.display = any ? 'inline-flex' : 'none';
  }

  function update(){
    readState();
    let visibleCount = 0;
    cards.forEach(card => {
      let visible = true;
      if(state.text && !(card.dataset.name || '').toLowerCase().includes(state.text)) visible = false;
      selects.forEach(sel => {
        const key = sel.dataset.filterKey;
        if(state[key] && card.dataset[key] !== state[key]) visible = false;
      });
      card.style.display = visible ? '' : 'none';
      if(visible) visibleCount++;
    });
    if(resultsCountEl) resultsCountEl.textContent = visibleCount + (visibleCount === 1 ? ' result' : ' results');
    if(emptyState) emptyState.hidden = visibleCount !== 0;
    if(grid) grid.hidden = visibleCount === 0;
    renderChips();
  }

  function sortCards(){
    if(!sortSelect || !grid) return;
    const mode = sortSelect.value;
    const sorted = cards.slice().sort((a,b) => {
      if(mode === 'price-asc') return parseFloat(a.dataset.price) - parseFloat(b.dataset.price);
      if(mode === 'price-desc') return parseFloat(b.dataset.price) - parseFloat(a.dataset.price);
      if(mode === 'rating') return parseFloat(b.dataset.rating||0) - parseFloat(a.dataset.rating||0);
      return 0;
    });
    sorted.forEach(c => grid.appendChild(c));
  }

  selects.forEach(sel => sel.addEventListener('change', update));
  if(searchInput) searchInput.addEventListener('input', debounce(update, 200));
  if(clearAllBtn) clearAllBtn.addEventListener('click', () => {
    selects.forEach(s => s.value='');
    if(searchInput) searchInput.value='';
    update();
  });
  if(sortSelect) sortSelect.addEventListener('change', sortCards);

  applyURLParams();
  update();
}

function debounce(fn, wait){
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), wait); };
}
function escapeHtml(str){
  return str.replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}

/* ---------- traveler stepper + price calc (tour detail page) ---------- */
function initBookingWidget(){
  const widget = document.querySelector('[data-booking-widget]');
  if(!widget) return;
  const basePrice = parseFloat(widget.dataset.basePrice);
  const adultsEl = widget.querySelector('[data-travelers="adults"] [data-count]');
  const childrenEl = widget.querySelector('[data-travelers="children"] [data-count]');
  const totalEl = widget.querySelector('[data-total]');
  const subtotalEl = widget.querySelector('[data-subtotal]');
  const feesEl = widget.querySelector('[data-fees]');

  function counts(){
    return {
      adults: parseInt(adultsEl.textContent, 10),
      children: parseInt(childrenEl.textContent, 10)
    };
  }
  function recalc(){
    const {adults, children} = counts();
    const subtotal = adults * basePrice + children * basePrice * 0.7;
    const fees = subtotal * 0.06;
    if(subtotalEl) subtotalEl.textContent = formatCurrency(subtotal);
    if(feesEl) feesEl.textContent = formatCurrency(fees);
    if(totalEl) totalEl.textContent = formatCurrency(subtotal + fees);
  }
  widget.querySelectorAll('[data-step]').forEach(btn => {
    btn.addEventListener('click', () => {
      const group = btn.closest('[data-travelers]');
      const countEl = group.querySelector('[data-count]');
      let val = parseInt(countEl.textContent, 10);
      const dir = btn.dataset.step === 'inc' ? 1 : -1;
      const min = group.dataset.travelers === 'adults' ? 1 : 0;
      val = Math.max(min, Math.min(12, val + dir));
      countEl.textContent = val;
      recalc();
    });
  });
  recalc();

  const bookBtn = widget.querySelector('[data-book-btn]');
  if(bookBtn){
    bookBtn.addEventListener('click', () => {
      const dateSel = widget.querySelector('[data-departure-date]');
      if(dateSel && !dateSel.value){
        dateSel.focus();
        showToast('Choose a departure date to continue.');
        return;
      }
      showToast('This demo ends before payment \u2014 no charge has been made.');
    });
  }
}
function formatCurrency(n){
  return '$' + n.toLocaleString('en-US', {maximumFractionDigits:0});
}
document.addEventListener('DOMContentLoaded', initBookingWidget);

/* ---------- gallery lightbox ---------- */
function initGallery(){
  const gallery = document.querySelector('[data-gallery]');
  if(!gallery) return;
  const thumbs = Array.from(gallery.querySelectorAll('[data-thumb]'));
  const lightbox = document.querySelector('[data-lightbox]');
  if(!lightbox) return;
  const img = lightbox.querySelector('img');
  const closeBtn = lightbox.querySelector('[data-lightbox-close]');
  const prevBtn = lightbox.querySelector('[data-lightbox-prev]');
  const nextBtn = lightbox.querySelector('[data-lightbox-next]');
  let index = 0;

  function open(i){
    index = i;
    img.src = thumbs[index].dataset.full || thumbs[index].src;
    lightbox.hidden = false;
    closeBtn.focus();
    document.body.style.overflow = 'hidden';
  }
  function close(){
    lightbox.hidden = true;
    document.body.style.overflow = '';
  }
  function move(delta){
    index = (index + delta + thumbs.length) % thumbs.length;
    img.src = thumbs[index].dataset.full || thumbs[index].src;
  }
  thumbs.forEach((t, i) => t.addEventListener('click', () => open(i)));
  closeBtn.addEventListener('click', close);
  prevBtn.addEventListener('click', () => move(-1));
  nextBtn.addEventListener('click', () => move(1));
  lightbox.addEventListener('click', e => { if(e.target === lightbox) close(); });
  document.addEventListener('keydown', e => {
    if(lightbox.hidden) return;
    if(e.key === 'Escape') close();
    if(e.key === 'ArrowRight') move(1);
    if(e.key === 'ArrowLeft') move(-1);
  });
}
document.addEventListener('DOMContentLoaded', initGallery);
