import { auth, db } from './firebase-config.js';
import { onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js';
import { collection, getDocs } from 'https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js';

// ===================================
// 1. REDIRECCIONES Y MANEJADORES GLOBALES
// ===================================

const redirectToLogin = () => window.location.href = 'login.html';
const redirectToSignup = () => window.location.href = 'registro.html';
const redirectToProfile = () => window.location.href = 'perfil.html';
const redirectToContacts = () => window.location.href = 'contactanos.html'; 

// 📞 Configuración de WhatsApp (AQUÍ DEBES MODIFICAR)
// ⚠️ IMPORTANTE: Usa el formato de código de país + número, sin signos + o espacios (Ejemplo: 5491112345678)
const WHATSAPP_NUMBER = '5491123885705'; // <-- LÍNEA PARA MODIFICAR EL NÚMERO
const WHATSAPP_MESSAGE_BASE = 'Hola, estoy interesado en tu propiedad.';


// 🚪 Cerrar sesión
async function handleLogout() {
    try {
        await signOut(auth);
        console.log("Sesión cerrada correctamente.");
        window.location.href = 'index.html'; 
    } catch (error) {
        console.error("Error al cerrar sesión:", error);
        alert("No se pudo cerrar sesión. Inténtalo de nuevo.");
    }
}

// 🔐 Configuración de botones del Header
function setupAuthButtons() {
    // 1. Botones para usuarios deslogueados
    document.querySelector('.acceder-btn')?.addEventListener('click', redirectToLogin);
    document.querySelector('.registrarse-btn')?.addEventListener('click', redirectToSignup);

    // 2. Botones para usuarios logueados (se asignan aquí para que estén listos)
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
            // Usuario logueado
            setDisplay('#auth-buttons', 'none');
            setDisplay('#perfil-logout-buttons', 'flex');
            setDisplay('#publicar-btn', 'block');
            setDisplay('#mis-propiedades-btn', 'block');
        } else {
            // Usuario deslogueado
            setDisplay('#auth-buttons', 'flex');
            setDisplay('#perfil-logout-buttons', 'none');
            setDisplay('#publicar-btn', 'none');
            setDisplay('#mis-propiedades-btn', 'none');
        }
    });
}

// ---

// ===================================
// 2. LÓGICA DE PROPIEDADES Y RENDERIZADO
// ===================================

let allProperties = [];

// 🎲 Cargar propiedades aleatorias para el carrusel
async function getRandomProperties(count = 5) {
    try {
        const snapshot = await getDocs(collection(db, 'propiedades'));
        const all = [];
        snapshot.forEach(doc => all.push({ id: doc.id, ...doc.data() }));
        const shuffled = all.sort(() => 0.5 - Math.random());
        return shuffled.slice(0, count);
    } catch (error) {
        console.error("Error al cargar propiedades aleatorias:", error);
        return [];
    }
}

async function setupCarousel() {
    const carouselEl = document.querySelector('.carousel');
    if (!carouselEl) return;

    const props = await getRandomProperties(5);
    if (props.length === 0) {
        carouselEl.innerHTML = '<p class="text-center">No hay propiedades para mostrar.</p>';
        return;
    }

    const slides = props.map(p => `
        <div class="carousel-slide">
            <img class="imgCarousel" src="${p.imagenes?.[0] || 'img/imgHomeStockpile.jpg'}" alt="${p.direccion || 'Propiedad'}">
            <div class="carousel-overlay">
                <div class="carousel-tag">${p.estado || 'Disponible'}</div>
                <div class="carousel-price">USD ${p.precio?.toLocaleString() || '0'}</div>
                <div class="carousel-info">🛏️ ${p.dormitorio || 'N/A'}</div>
                <div class="carousel-delivery">📍 Entrega: ${p.entrega || 'Inmediata'}</div>
                <div class="carousel-address">${p.direccion || 'Dirección no disponible'}</div>
                <div class="carousel-views">${(p.vistas || Math.floor(Math.random() * 100000)).toLocaleString()} vistas</div>
            </div>
        </div>
    `).join('');

    const dots = props.map((_, i) => `<span class="dot ${i === 0 ? 'active' : ''}"></span>`).join('');

    carouselEl.innerHTML = `${slides}
        <button class="carousel-prev">‹</button>
        <button class="carousel-next">›</button>
        <div class="carousel-dots">${dots}</div>`;

    // Lógica de navegación
    let idx = 0;
    const slidesEls = document.querySelectorAll('.carousel-slide');
    const dotsEls = document.querySelectorAll('.dot');
    const total = slidesEls.length;
    const prev = document.querySelector('.carousel-prev');
    const next = document.querySelector('.carousel-next');

    const update = () => {
        slidesEls.forEach(s => s.classList.remove('active'));
        dotsEls.forEach((d, i) => d.classList.toggle('active', i === idx));
        if (slidesEls[idx]) slidesEls[idx].classList.add('active');
    };

    next?.addEventListener('click', () => { if (idx < total - 1) { idx++; update(); } });
    prev?.addEventListener('click', () => { if (idx > 0) { idx--; update(); } });
    dotsEls.forEach((dot, i) => dot.addEventListener('click', () => { idx = i; update(); }));

    update();
}

// 📞 FUNCIÓN CORREGIDA: Asignar listeners a los botones de Contacto y WhatsApp
function setupCardContactButtons() {
    
    // 1. Botón "Contactar 📧" (E-mail/Formulario): Redirige a contactanos.html
    document.querySelectorAll('.contacto-btn').forEach(button => {
        button.addEventListener('click', redirectToContacts);
    });

    // 2. Botón "WhatsApp 💬": Abre el chat de WhatsApp con un mensaje predefinido
    document.querySelectorAll('.whatsapp-btn').forEach(button => {
        button.addEventListener('click', (event) => {
            // Buscamos el elemento contenedor de la tarjeta para extraer la dirección
            const propertyCard = event.target.closest('.propiedad-card');
            // Intentamos obtener la dirección desde el H3 de la tarjeta, si no existe, usamos un genérico
            const direccion = propertyCard?.querySelector('.propiedad-informacion h3')?.textContent || 'una propiedad listada en su sitio web';
            
            // Codificar el mensaje para la URL (es crucial para los espacios y caracteres especiales)
            const encodedMessage = encodeURIComponent(`${WHATSAPP_MESSAGE_BASE} ${direccion}`);
            
            // Crear el enlace completo usando wa.me
            const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;
            
            // Abrir el enlace en una nueva pestaña
            window.open(whatsappUrl, '_blank');
        });
    });
}


// Renderizar listado de propiedades
function renderPropertyList(properties) {
    const container = document.querySelector('.listados-container');
    const counter = document.getElementById('resultados-contador');
    if (!container || !counter) return;

    counter.textContent = `${properties.length} resultados`;
    container.innerHTML = properties.map(p => {
        const precio = `USD ${p.precio?.toLocaleString() || '0'}${p.expensas ? ` + $${p.expensas.toLocaleString()} expensas` : ''}`;
        const vistas = p.vistas || Math.floor(Math.random() * 100000);
        const direccion = p.direccion || 'Dirección no disponible';
        const tipo = `${p.tipoDePropiedad || 'Propiedad'} en ${p.tipoDeServicio || 'Venta'} en ${p.barrio || 'Barrio'}, ${p.ubicacion || 'Ubicación'}`;
        const superficie = p.superficie || 'N/A';
        const dorms = p.dormitorio || 'N/A';
        const antiguedad = p.antiguedad || 'N/A';
        const desc = p.descripcion || 'Sin descripción.';
        const caract = (p.caracteristicas || []).map(c => `<span>${c}</span>`).join('') || '<span>Sin características</span>';

        return `
            <div class="propiedad-card">
                <div class="imagenDeFondo-card">
                    <img src="${p.imagenes?.[0] || 'img/imgHomeStockpile.jpg'}" alt="${direccion}">
                    <div class="propiedad-precio">${precio}</div>
                    <div class="propiedad-vistas">👁️ ${vistas.toLocaleString()} vistas</div>
                </div>
                <div class="propiedad-informacion">
                    <h3>${direccion}</h3>
                    <p class="propiedad-tipo">${tipo}</p>
                    <div class="propiedad-detalles">
                        <span>📏 ${superficie} m² cubie.</span>
                        <span>🛏️ ${dorms}</span>
                        <span>🏠 ${antiguedad}</span>
                    </div>
                    <p class="propiedad-descripcion">${desc}</p>
                    <div class="propiedad-caracteristicas">
                        ${caract}
                    </div>
                    <div class="propiedad-contacto">
                        <button class="whatsapp-btn">WhatsApp 💬</button>
                        <button class="contacto-btn">Contactar 📧</button>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    // **IMPORTANTE:** Asignar los listeners de contacto después de renderizar
    setupCardContactButtons();
}

// 🎯 Filtrar propiedades según los selectores
function applyFilters() {
    const ubicacion = document.getElementById('filtro-ubicacion').value;
    const tipoServicio = document.getElementById('filtro-tipo-servicio').value;
    const tipoPropiedad = document.getElementById('filtro-tipo-propiedad').value;
    const rangoPrecio = document.getElementById('filtro-precio').value;
    const dormitorios = document.getElementById('filtro-dormitorios').value;

    let filtered = [...allProperties];

    if (ubicacion) {
        filtered = filtered.filter(p => p.ubicacion === ubicacion);
    }

    if (tipoServicio) {
        filtered = filtered.filter(p => p.tipoDeServicio === tipoServicio);
    }

    if (tipoPropiedad) {
        filtered = filtered.filter(p => p.tipoDePropiedad === tipoPropiedad);
    }

    if (rangoPrecio) {
        const [min, max] = getMinMaxFromRange(rangoPrecio);
        filtered = filtered.filter(p => {
            const precio = p.precio || 0;
            return precio >= min && (max === null || precio <= max);
        });
    }

    if (dormitorios) {
        if (dormitorios === '3+') {
            filtered = filtered.filter(p => parseInt(p.dormitorio) >= 3);
        } else {
            filtered = filtered.filter(p => p.dormitorio === dormitorios);
        }
    }

    renderPropertyList(filtered);
}

// Ayuda: Convertir rango de precio en min/max
function getMinMaxFromRange(range) {
    switch (range) {
        case '0-100000': return [0, 100000];
        case '100000-200000': return [100000, 200000];
        case '200000+': return [200000, null]; // Sin límite superior
        default: return [0, null];
    }
}

// 🔄 Ordenamiento
function setupOrdering() {
    const select = document.getElementById('ordenar-por');
    if (!select) return;

    select.addEventListener('change', () => {
        let sorted = [...allProperties];
        const value = select.value;

        switch (value) {
            case 'precioAsc':
                sorted.sort((a, b) => (a.precio || 0) - (b.precio || 0));
                break;
            case 'precioDesc':
                sorted.sort((a, b) => (b.precio || 0) - (a.precio || 0));
                break;
            case 'reciente':
                sorted.sort((a, b) => {
                    const dateA = a.fechaPublicacion ? new Date(a.fechaPublicacion).getTime() : 0;
                    const dateB = b.fechaPublicacion ? new Date(b.fechaPublicacion).getTime() : 0;
                    return dateB - dateA;
                });
                break;
            default:
                break;
        }

        renderPropertyList(sorted);
    });
}

function setupSearchButton() {
    const btn = document.getElementById('btn-buscar');
    if (!btn) return;

    btn.addEventListener('click', () => {
        console.log("🔍 Buscando con filtros...");
        applyFilters();
    });
}

// 📥 Cargar listado inicial
async function loadPropertyList() {
    const container = document.querySelector('.listados-container');
    if (!container) return;

    try {
        const snapshot = await getDocs(collection(db, 'propiedades'));
        allProperties = [];
        snapshot.forEach(doc => allProperties.push({ id: doc.id, ...doc.data() }));
        renderPropertyList(allProperties);
    } catch (error) {
        console.error("Error al cargar el listado:", error);
        container.innerHTML = '<p class="text-center">Error al cargar propiedades.</p>';
    }
}

// ---

// ===================================
// 3. INICIALIZACIÓN
// ===================================

function initApp() {
    // 1. Configurar los event listeners del header (Acceder, Registrarse, Perfil, Logout)
    setupAuthButtons();
    
    // 2. Escuchar cambios de autenticación para mostrar/ocultar botones del header
    handleAuthStateChange();
    
    // 3. Inicializar la lógica principal de la página
    if (typeof lucide !== 'undefined') lucide.createIcons();
}


// ▶️ Inicialización
document.addEventListener("DOMContentLoaded", async () => {
    initApp(); // Inicializa la lógica de Auth y botones

    // Inicializa el contenido asíncrono
    await setupCarousel();
    await loadPropertyList(); 
    setupOrdering();
    setupSearchButton();
});