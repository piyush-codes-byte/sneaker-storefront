const filterButtons = document.querySelectorAll('.filter-button');
const productCards = document.querySelectorAll('.product-card');
const emptyState = document.querySelector('.empty-state');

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

let bagCount = 0;
const bagCountLabel = document.querySelector('#bag-count');
const bagButton = document.querySelector('.bag-button');
document.querySelectorAll('.add-button').forEach((button) => {
  button.addEventListener('click', () => {
    bagCount += 1;
    bagCountLabel.textContent = String(bagCount);
    bagButton.setAttribute('aria-label', `Shopping bag, ${bagCount} ${bagCount === 1 ? 'item' : 'items'}`);
    button.classList.add('added');
    button.innerHTML = 'Added to bag <span aria-hidden="true">✓</span>';
    window.setTimeout(() => {
      button.classList.remove('added');
      button.innerHTML = 'Add to bag <span aria-hidden="true">+</span>';
    }, 1200);
  });
});

document.querySelectorAll('.favorite-button').forEach((button) => {
  button.addEventListener('click', () => {
    const favorite = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(favorite));
    button.textContent = favorite ? '♥' : '♡';
    const label = button.getAttribute('aria-label').replace(/^(Add|Remove) /, '');
    button.setAttribute('aria-label', `${favorite ? 'Remove' : 'Add'} ${label}`);
  });
});

const menuToggle = document.querySelector('.menu-toggle');
const mainNav = document.querySelector('.main-nav');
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

document.querySelector('.newsletter-form').addEventListener('submit', (event) => {
  event.preventDefault();
  document.querySelector('.form-message').textContent = 'You’re on the list. Talk soon!';
  event.currentTarget.reset();
});

document.querySelector('.search-button').addEventListener('click', () => {
  document.querySelector('#shop').scrollIntoView({ behavior: 'smooth' });
  document.querySelector('#products').focus({ preventScroll: true });
});
