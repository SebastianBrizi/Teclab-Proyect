import './firebase-config.js';
import { getAuth, onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js';
const { auth } = await import('./firebase-config.js');

function redirectToLogin() {
    window.location.href = 'login.html';
}

function redirectToSignup() {
    window.location.href = 'registro.html';
}

function redirectToProfile() {
    window.location.href = 'perfil.html';
}

async function handleLogout() {
    try {
        await signOut(auth);
        console.log("Sesión cerrada correctamente.");
        // Opcional: Recargar la página para que onAuthStateChanged se ejecute de nuevo
        // window.location.reload(); 
    } catch (error) {
        console.error("Error al cerrar sesión:", error);
        alert("Error al cerrar sesión. Inténtalo de nuevo.");
    }
}

// === CONFIGURACIÓN DE EVENTOS DE AUTENTICACIÓN ===

function setupAuthButtons() {
    const accederBtn = document.querySelector('.acceder-btn');
    const registrarseBtn = document.querySelector('.registrarse-btn');

    if (accederBtn) {
        // Usamos addEventListener sin remove, es más limpio a menos que se re-ejecute en bucle.
        accederBtn.addEventListener('click', redirectToLogin);
    }

    if (registrarseBtn) {
        registrarseBtn.addEventListener('click', redirectToSignup);
    }
}

function setupProfileAndLogoutButtons() {
    const perfilBtn = document.querySelector('.perfil-btn');
    const logoutBtn = document.querySelector('.logout-btn');

    if (perfilBtn) {
        perfilBtn.addEventListener('click', redirectToProfile);
    }

    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
}

// === OTRAS FUNCIONALIDADES (CARRUSEL, FILTROS, INTERACCIONES) ===

function setupCarousel() {
    let currentIndex = 0;
    const slides = document.querySelectorAll('.carousel-slide');
    const totalSlides = slides.length;
    const dots = document.querySelectorAll('.dot');
    const prevBtn = document.querySelector('.carousel-prev');
    const nextBtn = document.querySelector('.carousel-next');

    function updateCarousel() {
        slides.forEach(slide => slide.classList.remove('active'));
        slides[currentIndex].classList.add('active');
        dots.forEach((dot, i) => dot.classList.toggle('active', i === currentIndex));
    }

    nextBtn?.addEventListener('click', () => {
        if (currentIndex < totalSlides - 1) {
            currentIndex++;
            updateCarousel();
        }
    });

    prevBtn?.addEventListener('click', () => {
        if (currentIndex > 0) {
            currentIndex--;
            updateCarousel();
        }
    });

    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => {
            currentIndex = index;
            updateCarousel();
        });
    });
}

function setupFilters() {
    const filterButton = document.getElementById('mas-filtros');
    if (filterButton) {
        filterButton.addEventListener('click', () => {
            const advancedFilters = document.getElementById('filtros-avanzados');
            if (advancedFilters) {
                advancedFilters.classList.toggle('hidden');
                filterButton.textContent = advancedFilters.classList.contains('hidden') ? 'Más filtros ▼' : 'Menos filtros ▲';
            }
        });
    }
}

function setupPropertyInteractions() {
    const heartButtons = document.querySelectorAll('.propiedad-acciones button:nth-child(2)');
    heartButtons.forEach(button => {
        button.addEventListener('click', function () {
            // Alternar entre corazón relleno y vacío
            this.textContent = this.textContent.trim() === '❤️' ? '🤍' : '❤️';
        });
    });
}

if (auth) {
    onAuthStateChanged(auth, (user) => {
        const authButtons = document.getElementById('auth-buttons');
        const profileLogoutButtons = document.getElementById('perfil-logout-buttons');
        const publicarBtn = document.getElementById('publicar-btn'); // Referencia al botón de Publicar

        if (user) {
            // Usuario logueado
            if (authButtons) authButtons.style.display = 'none';
            if (profileLogoutButtons) profileLogoutButtons.style.display = 'flex';
            if (publicarBtn) publicarBtn.style.display = 'block'; // **CORRECCIÓN: MOSTRAR**
            setupProfileAndLogoutButtons();
        } else {
            // Usuario no logueado
            if (authButtons) authButtons.style.display = 'flex';
            if (profileLogoutButtons) profileLogoutButtons.style.display = 'none';
            if (publicarBtn) publicarBtn.style.display = 'none'; // **CORRECCIÓN: OCULTAR**
            setupAuthButtons();
        }
    });
} else {
    console.error("Firebase Auth no pudo ser inicializado o importado.");
    const authButtons = document.getElementById('auth-buttons');
    const profileLogoutButtons = document.getElementById('perfil-logout-buttons');
    const publicarBtn = document.getElementById('publicar-btn');

    if (authButtons) authButtons.style.display = 'flex';
    if (profileLogoutButtons) profileLogoutButtons.style.display = 'none';
    if (publicarBtn) publicarBtn.style.display = 'none';
    setupAuthButtons();
}

document.addEventListener("DOMContentLoaded", () => {

    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    setupCarousel();
    setupFilters();
    setupPropertyInteractions();

    if (!auth?.currentUser) {
        setupAuthButtons();
    }
});