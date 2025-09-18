// main.js


const APP_URL = "http://localhost:8081"; // backend URL
let isSidebarCollapsed = false;
fetch('../nav/sidebar.html')
    .then(res => res.text())
    .then(html => {
        document.getElementById('sidebar-container').innerHTML = html;
        // Re-initialize sidebar events after loading
        const sidebarToggleBtn = document.getElementById('sidebarToggle');
        if (sidebarToggleBtn) sidebarToggleBtn.addEventListener('click', toggleSidebar);

        const mobileMenuBtn = document.getElementById('mobileMenuBtn');
        if (mobileMenuBtn) {
            mobileMenuBtn.addEventListener('click', () => {
                const sidebarEl = document.getElementById('sidebar');
                const overlayEl = document.getElementById('sidebarOverlay');
                if (sidebarEl) sidebarEl.classList.add('open');
                if (overlayEl) overlayEl.style.display = 'block';
                document.body.classList.add('sidebar-open');
            });
        }
    });

// Loader functions (optional, keep if you use a loader)
function showLoader() {
    const loaderEl = document.getElementById('loader');
    if (loaderEl) loaderEl.classList.remove('hidden');
}
function hideLoader() {
    const loaderEl = document.getElementById('loader');
    if (loaderEl) loaderEl.classList.add('hidden');
}


// Centralized API request function
async function apiRequest(endpoint, options = {}) {
    try {
        const res = await fetch(`${APP_URL}${endpoint}`, {
            credentials: 'include',
            ...options
        });
        return await res.json();
    } catch (err) {
        console.error(`API request failed for ${endpoint}:`, err);
        return {};
    }
}


// Sidebar and mobile menu event binding (call this after sidebar is loaded)
function initSidebarEvents() {
    const sidebarToggleBtn = document.getElementById('sidebarToggle');
    if (sidebarToggleBtn) sidebarToggleBtn.addEventListener('click', toggleSidebar);

    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            const sidebarEl = document.getElementById('sidebar');
            const overlayEl = document.getElementById('sidebarOverlay');
            if (sidebarEl) sidebarEl.classList.add('open');
            if (overlayEl) overlayEl.style.display = 'block';
            document.body.classList.add('sidebar-open');
        });
    }

    // Optional: close sidebar on Esc key
    window.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') closeSidebar();
    });
}


// Sidebar toggle
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const app = document.getElementById('app');
    isSidebarCollapsed = !isSidebarCollapsed;

    if (isSidebarCollapsed) {
        sidebar.classList.add('sidebar-collapsed', 'w-20');
        sidebar.classList.remove('w-64');
        if (app) app.classList.replace('ml-64', 'ml-20');
        sidebar.querySelector('.text-lg')?.classList.add('hidden');
        sidebar.querySelectorAll('.nav-text, .lang-text, .logout-text')
            .forEach(el => el.classList.add('hidden'));
        sidebar.querySelectorAll('.lang-btn, .logout-btn')
            .forEach(el => el.classList.add('justify-center'));
        sidebar.querySelector('.sidebar-footer')?.classList.add('items-center');
        document.getElementById('sidebarToggle').innerHTML = '<i class="fas fa-chevron-right"></i>';
    } else {
        sidebar.classList.remove('sidebar-collapsed', 'w-20');
        sidebar.classList.add('w-64');
        if (app) app.classList.replace('ml-20', 'ml-64');
        sidebar.querySelector('.text-lg')?.classList.remove('hidden');
        sidebar.querySelectorAll('.nav-text, .lang-text, .logout-text')
            .forEach(el => el.classList.remove('hidden'));
        sidebar.querySelectorAll('.lang-btn, .logout-btn')
            .forEach(el => el.classList.remove('justify-center'));
        sidebar.querySelector('.sidebar-footer')?.classList.remove('items-center');
        document.getElementById('sidebarToggle').innerHTML = '<i class="fas fa-chevron-left"></i>';
    }
}


// Logout (without auth)
function logout() {
    window.location.href = "../../index.html";
}


// Close sidebar
function closeSidebar() {
    const sidebarEl = document.getElementById('sidebar');
    const overlayEl = document.getElementById('sidebarOverlay');
    if (sidebarEl) sidebarEl.classList.remove('open');
    if (overlayEl) overlayEl.style.display = 'none';
    document.body.classList.remove('sidebar-open');
}
