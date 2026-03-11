const setActiveNav = () => {
  const path = window.location.pathname;
  document.querySelectorAll('.nav-links a').forEach((link) => {
    if (path.endsWith(link.getAttribute('href'))) {
      link.classList.add('active');
    }
  });
};

const keywordScore = (text) => {
  const keywords = ['urgent', 'verify', 'account', 'password', 'transfer', 'winner', 'link'];
  const matches = keywords.filter((word) => text.toLowerCase().includes(word));
  if (matches.length >= 3) return 'scam';
  if (matches.length >= 1) return 'caution';
  return 'safe';
};

const initDashboardForm = () => {
  const form = document.querySelector('[data-dashboard-form]');
  if (!form) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const channel = form.querySelector('#channel').value;
    const message = form.querySelector('#message').value;
    const params = new URLSearchParams({ channel, message });
    window.location.href = `results.html?${params.toString()}`;
  });
};

const getUsers = () => {
  const raw = localStorage.getItem('scam_users');
  return raw ? JSON.parse(raw) : [];
};

const saveUsers = (users) => {
  localStorage.setItem('scam_users', JSON.stringify(users));
};

const setFormMessage = (form, message, isError = true) => {
  const messageEl = form.querySelector('[data-form-message]');
  if (!messageEl) return;
  messageEl.textContent = message;
  messageEl.style.color = isError ? '#b91c1c' : '#0f766e';
};

const initSignupForm = () => {
  const form = document.querySelector('[data-signup-form]');
  if (!form) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const name = form.querySelector('#name').value.trim();
    const reg = form.querySelector('#reg').value.trim();
    const campus = form.querySelector('#campus').value.trim();
    const email = form.querySelector('#email').value.trim().toLowerCase();
    const password = form.querySelector('#password').value.trim();

    if (!name || !reg || !campus || !email || !password) {
      setFormMessage(form, 'Please complete all required fields.');
      return;
    }
    if (password.length < 6) {
      setFormMessage(form, 'Password must be at least 6 characters.');
      return;
    }

    const users = getUsers();
    if (users.some((user) => user.email === email)) {
      setFormMessage(form, 'An account with this email already exists.');
      return;
    }

    users.push({ name, reg, campus, email, password });
    saveUsers(users);
    localStorage.setItem('scam_current_user', email);
    setFormMessage(form, 'Account created. You can now log in.', false);
    form.reset();
  });
};

const initLoginForm = () => {
  const form = document.querySelector('[data-login-form]');
  if (!form) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const email = form.querySelector('#email').value.trim().toLowerCase();
    const password = form.querySelector('#password').value.trim();

    const users = getUsers();
    const match = users.find((user) => user.email === email && user.password === password);
    if (!match) {
      setFormMessage(form, 'Invalid email or password.');
      return;
    }

    localStorage.setItem('scam_current_user', email);
    setFormMessage(form, 'Login successful. Redirecting...', false);
    setTimeout(() => {
      window.location.href = 'dashboard.html';
    }, 600);
  });
};

const initResults = () => {
  const resultCard = document.querySelector('[data-result]');
  if (!resultCard) return;

  const params = new URLSearchParams(window.location.search);
  const message = params.get('message') || '';
  const channel = params.get('channel') || 'Message';
  const status = keywordScore(message);

  const statusEl = resultCard.querySelector('[data-status]');
  const summaryEl = resultCard.querySelector('[data-summary]');
  const contextEl = resultCard.querySelector('[data-context]');

  if (status === 'scam') {
    statusEl.textContent = 'Potential Scam Detected';
    statusEl.classList.remove('safe');
    summaryEl.textContent =
      'The message contains multiple scam indicators like urgency and credential requests.';
  } else if (status === 'caution') {
    statusEl.textContent = 'Proceed With Caution';
    statusEl.classList.remove('safe');
    summaryEl.textContent =
      'The message shows some risk indicators. Verify the sender before taking action.';
  } else {
    statusEl.textContent = 'No Scam Indicators Found';
    statusEl.classList.add('safe');
    summaryEl.textContent =
      'The message does not match common scam patterns. Still verify unusual requests.';
  }

  contextEl.textContent = `Channel: ${channel}`;
};

setActiveNav();
initDashboardForm();
initResults();
initSignupForm();
initLoginForm();
