const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const filterButtons = $$('.filter-button');
const productCards = $$('.product-card');
const emptyState = $('.empty-state');

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    filterButtons.forEach((item) => {
      const selected = item === button;
      item.classList.toggle('active', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    let visibleCount = 0;
    productCards.forEach((card) => {
      const visible = filter === 'all' || card.dataset.category === filter;
      card.hidden = !visible;
      if (visible) visibleCount += 1;
    });
    emptyState.hidden = visibleCount > 0;
  });
});

const storage = {
  get(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }
};

let cart = storage.get('sole-cart', []);
const bagCountLabel = $('#bag-count');
const bagButton = $('.bag-button');
const cartItems = $('.cart-items');
const cartSubtotal = $('#cart-subtotal');
const checkoutButton = $('#checkout-button');

const products = productCards.map((card) => ({
  id: $('h3', card).textContent.trim(),
  name: $('h3', card).textContent.trim(),
  subtitle: $('.product-info p', card).textContent.trim(),
  price: Number($('.price', card).textContent.replace(/[^0-9.]/g, '')),
  image: $('img', card).src,
  category: card.dataset.category
}));

function showToast(message) {
  const toast = $('.toast');
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove('show'), 2200);
}

function openOverlay(id) {
  const overlay = document.getElementById(id);
  if (!overlay) return;
  overlay.hidden = false;
  document.body.style.overflow = 'hidden';
  const focusTarget = $('input, button', overlay);
  window.setTimeout(() => focusTarget?.focus(), 20);
}

function closeOverlay(id) {
  const overlay = document.getElementById(id);
  if (!overlay) return;
  overlay.hidden = true;
  if (!$$('.overlay:not([hidden]), .modal-overlay:not([hidden])').length) document.body.style.overflow = '';
}

function updateCart() {
  const count = cart.reduce((total, item) => total + item.quantity, 0);
  bagCountLabel.textContent = String(count);
  bagButton.setAttribute('aria-label', `Shopping bag, ${count} ${count === 1 ? 'item' : 'items'}`);
  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  cartSubtotal.textContent = `$${subtotal.toFixed(0)}`;
  $('#checkout-total').textContent = `$${subtotal.toFixed(0)}`;
  checkoutButton.disabled = cart.length === 0;
  storage.set('sole-cart', cart);

  if (!cart.length) {
    cartItems.innerHTML = '<p class="cart-empty">Your bag is empty.<br>Find a pair you’ll live in.</p>';
    return;
  }

  cartItems.innerHTML = cart.map((item) => `
    <article class="cart-item" data-id="${item.id}">
      <img src="${item.image}" alt="">
      <div>
        <h3>${item.name}</h3>
        <p>$${item.price}</p>
        <div class="quantity-control" aria-label="Quantity for ${item.name}">
          <button type="button" data-action="decrease" aria-label="Decrease quantity">−</button>
          <span>${item.quantity}</span>
          <button type="button" data-action="increase" aria-label="Increase quantity">+</button>
        </div>
      </div>
      <button class="remove-item" type="button" data-action="remove">Remove</button>
    </article>
  `).join('');
}

function addToCart(product) {
  const existing = cart.find((item) => item.id === product.id);
  if (existing) existing.quantity += 1;
  else cart.push({ ...product, quantity: 1 });
  updateCart();
  showToast(`${product.name} added to your bag`);
}

$$('.add-button').forEach((button) => {
  button.addEventListener('click', () => {
    const card = button.closest('.product-card');
    addToCart(products.find((product) => product.id === $('h3', card).textContent.trim()));
    button.classList.add('added');
    button.innerHTML = 'Added to bag <span aria-hidden="true">✓</span>';
    window.setTimeout(() => {
      button.classList.remove('added');
      button.innerHTML = 'Add to bag <span aria-hidden="true">+</span>';
    }, 1200);
  });
});

bagButton.addEventListener('click', () => openOverlay('cart-overlay'));
$('.overlay-backdrop').addEventListener('click', () => closeOverlay('cart-overlay'));

cartItems.addEventListener('click', (event) => {
  const actionButton = event.target.closest('[data-action]');
  if (!actionButton) return;
  const itemElement = actionButton.closest('.cart-item');
  const item = cart.find((entry) => entry.id === itemElement.dataset.id);
  if (!item) return;
  if (actionButton.dataset.action === 'increase') item.quantity += 1;
  if (actionButton.dataset.action === 'decrease') item.quantity -= 1;
  if (actionButton.dataset.action === 'remove' || item.quantity <= 0) {
    cart = cart.filter((entry) => entry.id !== item.id);
  }
  updateCart();
});

checkoutButton.addEventListener('click', () => {
  closeOverlay('cart-overlay');
  openOverlay('checkout-modal');
});

$('#checkout-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  storage.set('sole-last-order', {
    number: `SS-${Date.now().toString().slice(-8)}`,
    name: data.get('name'),
    email: data.get('email'),
    items: cart,
    total: cart.reduce((total, item) => total + item.price * item.quantity, 0)
  });
  cart = [];
  updateCart();
  event.currentTarget.reset();
  closeOverlay('checkout-modal');
  showToast('Demo order placed successfully');
});

$$('.favorite-button').forEach((button) => {
  button.addEventListener('click', () => {
    const favorite = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(favorite));
    button.textContent = favorite ? '♥' : '♡';
    const label = button.getAttribute('aria-label').replace(/^(Add|Remove) /, '');
    button.setAttribute('aria-label', `${favorite ? 'Remove' : 'Add'} ${label}`);
  });
});

const menuToggle = $('.menu-toggle');
const mainNav = $('.main-nav');
menuToggle.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') !== 'true';
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  mainNav.classList.toggle('open', open);
});
mainNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
  mainNav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open menu');
}));

$('.newsletter-form').addEventListener('submit', (event) => {
  event.preventDefault();
  $('.form-message').textContent = 'You’re on the list. Talk soon!';
  event.currentTarget.reset();
});

const searchModal = $('#search-modal');
const searchInput = $('#search-input');
const searchResults = $('#search-results');

function renderSearch(query = '') {
  const normalized = query.trim().toLowerCase();
  const matches = products.filter((product) =>
    !normalized || `${product.name} ${product.subtitle} ${product.category}`.toLowerCase().includes(normalized)
  );
  searchResults.innerHTML = matches.length ? matches.map((product) => `
    <button class="search-result" type="button" data-product="${encodeURIComponent(product.id)}">
      <img src="${product.image}" alt="">
      <strong>${product.name}</strong>
      <span>$${product.price}</span>
    </button>
  `).join('') : '<p class="search-empty">No pairs found. Try “everyday” or “run”.</p>';
}

$('.search-button').addEventListener('click', () => {
  renderSearch();
  openOverlay('search-modal');
  window.setTimeout(() => searchInput.focus(), 30);
});
searchInput.addEventListener('input', () => renderSearch(searchInput.value));
searchResults.addEventListener('click', (event) => {
  const result = event.target.closest('.search-result');
  if (!result) return;
  const product = products.find((item) => item.id === decodeURIComponent(result.dataset.product));
  closeOverlay('search-modal');
  $('#shop').scrollIntoView({ behavior: 'smooth' });
  $$('.product-card').find((card) => $('h3', card).textContent.trim() === product.id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

$$('[data-close]').forEach((button) => button.addEventListener('click', () => closeOverlay(button.dataset.close)));
$$('.modal-overlay').forEach((overlay) => overlay.addEventListener('click', (event) => {
  if (event.target === overlay) closeOverlay(overlay.id);
}));

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  $$('.overlay:not([hidden]), .modal-overlay:not([hidden])').forEach((overlay) => closeOverlay(overlay.id));
});

const accountButton = $('.account-button');
const accountModal = $('#account-modal');
const accountTabs = $('.account-tabs');
const loginForm = $('#login-form');
const signupForm = $('#signup-form');

function currentSession() {
  return storage.get('sole-session', null);
}

function renderAccountState() {
  const session = currentSession();
  if (session) {
    accountButton.textContent = `Hi, ${session.name.split(' ')[0]}`;
    accountButton.classList.add('signed-in');
  } else {
    accountButton.textContent = 'Account';
    accountButton.classList.remove('signed-in');
  }
}

function openAccount() {
  const session = currentSession();
  if (session) {
    accountTabs.hidden = true;
    loginForm.hidden = false;
    signupForm.hidden = true;
    $('#login-form h2').textContent = `Hi, ${session.name}`;
    $('#login-form label').hidden = true;
    $('#login-form label:nth-of-type(2)').hidden = true;
    $('#login-form .modal-primary').textContent = 'Log out';
    $('#login-form .account-message').textContent = `Signed in as ${session.email}`;
  } else {
    accountTabs.hidden = false;
    loginForm.hidden = false;
    signupForm.hidden = true;
    $('#login-form h2').textContent = 'Welcome back';
    $$('#login-form label').forEach((label) => { label.hidden = false; });
    $('#login-form .modal-primary').textContent = 'Log in';
    $('#login-form .account-message').textContent = '';
  }
  openOverlay('account-modal');
}

accountButton.addEventListener('click', openAccount);

$$('.account-tab').forEach((tab) => tab.addEventListener('click', () => {
  $$('.account-tab').forEach((item) => {
    const selected = item === tab;
    item.classList.toggle('active', selected);
    item.setAttribute('aria-selected', String(selected));
  });
  const signup = tab.dataset.accountTab === 'signup';
  loginForm.hidden = signup;
  signupForm.hidden = !signup;
}));

signupForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const users = storage.get('sole-users', []);
  const email = data.get('email').trim().toLowerCase();
  if (users.some((user) => user.email === email)) {
    $('.account-message', signupForm).textContent = 'An account with this email already exists.';
    return;
  }
  const user = { name: data.get('name').trim(), email, password: data.get('password') };
  users.push(user);
  storage.set('sole-users', users);
  storage.set('sole-session', { name: user.name, email: user.email });
  event.currentTarget.reset();
  renderAccountState();
  closeOverlay('account-modal');
  showToast(`Welcome, ${user.name}`);
});

loginForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (currentSession()) {
    storage.set('sole-session', null);
    renderAccountState();
    closeOverlay('account-modal');
    showToast('You’re logged out');
    return;
  }
  const data = new FormData(event.currentTarget);
  const email = data.get('email').trim().toLowerCase();
  const users = storage.get('sole-users', []);
  const user = users.find((entry) => entry.email === email && entry.password === data.get('password'));
  if (!user) {
    $('.account-message', loginForm).textContent = 'Email or password is incorrect.';
    return;
  }
  storage.set('sole-session', { name: user.name, email: user.email });
  event.currentTarget.reset();
  renderAccountState();
  closeOverlay('account-modal');
  showToast(`Welcome back, ${user.name}`);
});

updateCart();
renderAccountState();
