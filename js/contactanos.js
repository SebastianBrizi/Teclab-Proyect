import { auth } from './firebase-config.js';
import { onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js';

const redirectToLogin = () => window.location.href = 'login.html';
const redirectToSignup = () => window.location.href = 'registro.html';
const redirectToProfile = () => window.location.href = 'perfil.html';

const WHATSAPP_NUMBER = '5491123885705'; // <-- LÍNEA PARA MODIFICAR EL NÚMERO
const WHATSAPP_MESSAGE_BASE = 'Hola, quisiera contactar con la inmobiliaria para una consulta general.';

async function handleLogout() {
    try {
        await signOut(auth);
        console.log("Sesión cerrada correctamente. Redirigiendo a index.");
        window.location.href = 'index.html'; 
    } catch (error) {
        console.error("Error al cerrar sesión:", error);
        alert("No se pudo cerrar sesión. Inténtalo de nuevo.");
    }
}

// 🔐 Configuración de botones del Header
function setupHeaderButtons() {
    // 1. Botones de Sesión (Acceder / Registrarse)
    document.querySelector('.acceder-btn')?.addEventListener('click', redirectToLogin);
    document.querySelector('.registrarse-btn')?.addEventListener('click', redirectToSignup);
    
    // 2. Botones de Usuario (Perfil / Cerrar Sesión)
    document.querySelector('.perfil-btn')?.addEventListener('click', redirectToProfile);
    document.querySelector('.logout-btn')?.addEventListener('click', handleLogout);
}

// 👤 Gestión de autenticación y visibilidad del Header
function handleAuthStateChange() {
    if (!auth) {
        console.error("Firebase Auth no está inicializado.");
        return;
    }

    onAuthStateChanged(auth, (user) => {
        const setDisplay = (sel, val) => { 
            const el = document.querySelector(sel); 
            if (el) el.style.display = val; 
        };

        if (user) {
            console.log("Usuario autenticado en Contactanos:", user.uid);
            setDisplay('#auth-buttons', 'none');
            setDisplay('#perfil-logout-buttons', 'flex');
            setDisplay('#publicar-btn', 'block');
            setDisplay('#mis-propiedades-btn', 'block');
        } else {
            console.log("Usuario desautenticado en Contactanos.");
            setDisplay('#auth-buttons', 'flex');
            setDisplay('#perfil-logout-buttons', 'none');
            setDisplay('#publicar-btn', 'none');
            setDisplay('#mis-propiedades-btn', 'none');
        }
    });
}

// 💬 NUEVA FUNCIÓN: Configura el botón de WhatsApp
function setupWhatsappButton() {
    const whatsappBtn = document.querySelector('.contacto-principal .whatsapp-btn');
    if (!whatsappBtn) return;
    
    // Generar el enlace de WhatsApp con el mensaje base
    const encodedMessage = encodeURIComponent(WHATSAPP_MESSAGE_BASE);
    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;
    
    // Asignar la URL generada al atributo 'href' del botón (si es un <a>)
    // Esto sobrescribe el enlace directo que ya tenías en el HTML
    whatsappBtn.setAttribute('href', whatsappUrl);
    
    // Aseguramos que se abra en una pestaña nueva
    whatsappBtn.setAttribute('target', '_blank');

    console.log("Botón de WhatsApp configurado con enlace dinámico.");
}

function setupContactPage() {
    // Inicializa los iconos (si la librería 'lucide' está cargada)
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
    
    // Llama a la nueva función de configuración de WhatsApp
    setupWhatsappButton();

    console.log("Página de Contacto inicializada.");
}

function initApp() {
    setupHeaderButtons();
    handleAuthStateChange();
    setupContactPage();
}

document.addEventListener("DOMContentLoaded", initApp);