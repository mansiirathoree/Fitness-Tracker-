 // --- Page Elements ---
const authPage = document.getElementById('auth-page');
const dashboardPage = document.getElementById('dashboard-page');

// --- Auth Elements ---
const authForm = document.getElementById('auth-form');
const formTitle = document.getElementById('form-title');
const toggleLink = document.getElementById('toggle-link');
const toggleText = document.getElementById('toggle-text');
const authMessage = document.getElementById('auth-message');
let isLogin = true;

// --- Dashboard Elements ---
const totalWorkoutsEl = document.getElementById('total-workouts');
const totalDurationEl = document.getElementById('total-duration');
const totalCaloriesEl = document.getElementById('total-calories');
const historyEl = document.getElementById('workout-history');
const showFormBtn = document.getElementById('show-form');
const clearDataBtn = document.getElementById('clear-data');
const formSection = document.getElementById('workout-form-section');
const form = document.getElementById('workout-form');
const logoutBtn = document.getElementById('logout');
const welcomeEl = document.getElementById('welcome');

// --- Check if logged in ---
let currentUser = localStorage.getItem('currentUser');
if (currentUser) showDashboard();
else showAuth();

// --- Switch Login/Signup ---
toggleLink.addEventListener('click', (e) => {
  e.preventDefault();
  isLogin = !isLogin;
  formTitle.textContent = isLogin ? 'Login' : 'Sign Up';
  toggleLink.textContent = isLogin ? 'Sign Up' : 'Login';
  toggleText.firstChild.textContent = isLogin
    ? "Don't have an account? "
    : "Already have an account? ";
  authMessage.textContent = '';
});

// --- Handle Login/Signup ---
authForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();
  if (!username || !password) {
    authMessage.textContent = 'Please fill all fields.';
    return;
  }

  const users = JSON.parse(localStorage.getItem('users')) || [];

  if (isLogin) {
    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
      localStorage.setItem('currentUser', username);
      currentUser = username;
      showDashboard();
    } else authMessage.textContent = 'Invalid username or password.';
  } else {
    const exists = users.some(u => u.username === username);
    if (exists) authMessage.textContent = 'Username already exists.';
    else {
      users.push({ username, password });
      localStorage.setItem('users', JSON.stringify(users));
      authMessage.style.color = 'green';
      authMessage.textContent = 'Account created! Please log in.';
      isLogin = true;
      formTitle.textContent = 'Login';
      toggleLink.textContent = 'Sign Up';
    }
  }
});

// --- Show Pages ---
function showAuth() {
  authPage.classList.remove('hidden');
  dashboardPage.classList.add('hidden');
}
function showDashboard() {
  authPage.classList.add('hidden');
  dashboardPage.classList.remove('hidden');
  welcomeEl.textContent = `Welcome, ${currentUser} 👋`;
  loadUserWorkouts();
}

// --- Workouts Data ---
let workouts = [];
let chart;

// --- Load Workouts ---
function loadUserWorkouts() {
  const allData = JSON.parse(localStorage.getItem('workoutData')) || {};
  workouts = allData[currentUser] || [];
  setupChart();
  updateDashboard();
}

// --- Save Workouts ---
function saveUserWorkouts() {
  const allData = JSON.parse(localStorage.getItem('workoutData')) || {};
  allData[currentUser] = workouts;
  localStorage.setItem('workoutData', JSON.stringify(allData));
}

// --- Chart Setup ---
function setupChart() {
  const ctx = document.getElementById('workoutChart');
  chart = new Chart(ctx, {
    type: 'bar',
    data: { labels: [], datasets: [{ label: 'Calories Burned', data: [], backgroundColor: 'rgba(0,123,255,0.5)' }] },
    options: { responsive: true, scales: { y: { beginAtZero: true } } }
  });
}

// --- Update Dashboard ---
function updateDashboard() {
  const totalWorkouts = workouts.length;
  const totalDuration = workouts.reduce((sum, w) => sum + w.duration, 0);
  const totalCalories = workouts.reduce((sum, w) => sum + w.calories, 0);
  totalWorkoutsEl.textContent = totalWorkouts;
  totalDurationEl.textContent = totalDuration;
  totalCaloriesEl.textContent = totalCalories;
  historyEl.innerHTML = workouts.map(w => `<li>${w.name} — ${w.duration} mins — ${w.calories} kcal</li>`).join('');
  chart.data.labels = workouts.map(w => w.name);
  chart.data.datasets[0].data = workouts.map(w => w.calories);
  chart.update();
  saveUserWorkouts();
}

// --- Add Workout ---
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('workout-name').value;
  const duration = parseInt(document.getElementById('workout-duration').value);
  const calories = parseInt(document.getElementById('workout-calories').value);
  workouts.push({ name, duration, calories });
  form.reset();
  formSection.classList.add('hidden');
  updateDashboard();
});

// --- Toggle Add Form ---
showFormBtn.addEventListener('click', () => {
  formSection.classList.toggle('hidden');
});

// --- Clear Data ---
clearDataBtn.addEventListener('click', () => {
  if (confirm('Clear all workout data?')) {
    workouts = [];
    updateDashboard();
  }
});

// --- Logout ---
logoutBtn.addEventListener('click', () => {
  localStorage.removeItem('currentUser');
  showAuth();
});
