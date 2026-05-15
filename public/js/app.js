// === Mobile menu toggle ===
const menuToggle = document.getElementById('menu-toggle');
const nav = document.getElementById('nav');
const overlay = document.getElementById('nav-overlay');

function closeMenu() {
  nav.classList.remove('open');
  overlay.classList.remove('open');
  menuToggle.textContent = '☰';
}
function openMenu() {
  nav.classList.add('open');
  overlay.classList.add('open');
  menuToggle.textContent = '✕';
}

menuToggle?.addEventListener('click', () => {
  nav.classList.contains('open') ? closeMenu() : openMenu();
});
overlay?.addEventListener('click', closeMenu);
nav?.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));

// === Show which deployment we're on ===
fetch('/api/deployment')
  .then((r) => r.json())
  .then((data) => {
    const badge = document.getElementById('deployment-badge');
    if (data.deployment && data.deployment !== 'local') {
      badge.textContent = `● ${data.deployment.toUpperCase()}`;
    } else {
      badge.textContent = '● LOCAL';
    }
  })
  .catch(() => {});

// === Load car inventory ===
async function loadCars() {
  const grid = document.getElementById('car-grid');
  try {
    const res = await fetch('/api/cars');
    const cars = await res.json();
    if (!cars.length) {
      grid.innerHTML = '<div class="loading">No cars available right now.</div>';
      return;
    }
    grid.innerHTML = cars
      .map(
        (car) => `
      <div class="car-card">
        <img src="${car.imageUrl}" alt="${car.year} ${car.make} ${car.model}"
             onerror="this.src='https://via.placeholder.com/400x220/0a0e27/6ee7ff?text=${encodeURIComponent(car.make + ' ' + car.model)}'" />
        <div class="car-card-body">
          <h3>${car.year} ${car.make} ${car.model}</h3>
          <div class="price">$${car.monthlyLease}<small>/mo</small></div>
          <div class="term">${car.termMonths}-month lease</div>
        </div>
      </div>
    `
      )
      .join('');
  } catch (err) {
    console.error(err);
    grid.innerHTML = '<div class="loading">Could not load inventory.</div>';
  }
}
loadCars();

// === Quote form ===
document.getElementById('quote-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const status = document.getElementById('form-status');
  const fd = new FormData(e.target);
  const payload = Object.fromEntries(fd.entries());

  status.textContent = 'Sending...';
  status.className = 'form-status';

  try {
    const res = await fetch('/api/quotes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (data.ok) {
      status.textContent = '✓ Got it! Neil will be in touch soon.';
      status.className = 'form-status success';
      e.target.reset();
    } else {
      throw new Error(data.error || 'failed');
    }
  } catch (err) {
    status.textContent = '✗ Something went wrong. Try again or email neil@carismadeals.com.';
    status.className = 'form-status error';
  }
});