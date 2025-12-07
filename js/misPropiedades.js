import { db, auth } from './firebase-config.js'; 

// Importaciones de las funciones de Firestore y Auth.
import { collection, getDocs, query, where, doc, deleteDoc } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";
import { signOut } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js";


// === FUNCIONES DE REDIRECCIÓN Y CIERRE DE SESIÓN ===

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
        // Redirigir a la página de inicio tras cerrar sesión
        window.location.href = 'index.html';
    } catch (error) {
        console.error("Error al cerrar sesión:", error);
        alert("Error al cerrar sesión. Inténtalo de nuevo.");
    }
}

// === MANEJO DEL ESTADO DE AUTENTICACIÓN ===

// Elementos del DOM
const authButtons = document.getElementById('auth-buttons');
const profileLogoutButtons = document.getElementById('perfil-logout-buttons');
const publicarBtn = document.getElementById('publicar-btn');
const misPropiedadesBtn = document.getElementById('mis-propiedades-btn');
const publicarNuevaBtn = document.getElementById('publicar-nueva-btn');

// Escuchar cambios en la autenticación
auth.onAuthStateChanged((user) => {
    if (user) {
        // Usuario autenticado: mostrar botones de perfil/logout y enlaces protegidos
        if (authButtons) authButtons.style.display = 'none';
        if (profileLogoutButtons) profileLogoutButtons.style.display = 'flex';
        if (publicarBtn) publicarBtn.style.display = 'block';
        
        // Configurar eventos para los botones de perfil y logout
        setupProfileAndLogoutButtons();

        // Cargar las propiedades del usuario
        loadUserProperties(user.uid);

    } else {
        // Usuario no autenticado: mostrar botones de acceso, ocultar lo demás
        if (authButtons) authButtons.style.display = 'flex';
        if (profileLogoutButtons) profileLogoutButtons.style.display = 'none';
        if (publicarBtn) publicarBtn.style.display = 'none';
        if (misPropiedadesBtn) misPropiedadesBtn.style.display = 'none';

        // Configurar eventos para los botones de acceso
        setupAuthButtons();

        // Mostrar mensaje de que debe iniciar sesión
        const estadoDiv = document.getElementById('propiedades-estado');
        if (estadoDiv) {
            estadoDiv.innerHTML = '<p>Debes iniciar sesión para ver tus propiedades.</p>';
            estadoDiv.style.display = 'block';
        }

        // Limpiar la lista de propiedades si no hay usuario
        const listaDiv = document.getElementById('propiedades-lista');
        if (listaDiv) listaDiv.innerHTML = '';
    }
});

function setupAuthButtons() {
    const accederBtn = document.querySelector('.acceder-btn');
    const registrarseBtn = document.querySelector('.registrarse-btn');

    if (accederBtn) accederBtn.addEventListener('click', redirectToLogin);
    if (registrarseBtn) registrarseBtn.addEventListener('click', redirectToSignup);
}

function setupProfileAndLogoutButtons() {
    const perfilBtn = document.querySelector('.perfil-btn');
    const logoutBtn = document.querySelector('.logout-btn');

    // Aseguramos que los listeners no se dupliquen
    if (perfilBtn) {
        perfilBtn.onclick = redirectToProfile;
    }

    if (logoutBtn) {
        logoutBtn.onclick = handleLogout;
    }
}

// === CARGA DE PROPIEDADES DEL USUARIO DESDE FIRESTORE ===

async function loadUserProperties(userId) {
    const estadoDiv = document.getElementById('propiedades-estado');
    const listaDiv = document.getElementById('propiedades-lista');

    if (!estadoDiv || !listaDiv) return;

    try {
        // Mostrar estado de carga
        estadoDiv.innerHTML = '<p>Cargando tus propiedades...</p>';
        estadoDiv.style.display = 'block';

        // Consulta para obtener las propiedades del usuario
        const q = query(collection(db, 'propiedades'), where('userId', '==', userId));
        const querySnapshot = await getDocs(q);

        // Limpiar la lista actual
        listaDiv.innerHTML = '';

        // Verificar si hay propiedades
        if (querySnapshot.empty) {
            estadoDiv.innerHTML = '<p>No has publicado ninguna propiedad aún. ¡Empieza ahora!</p>';
            return;
        }

        // Ocultar el estado de carga si hay propiedades
        estadoDiv.style.display = 'none';

        // Crear HTML para cada propiedad
        querySnapshot.forEach((documento) => {
            const propiedad = documento.data();
            const propiedadId = documento.id;

            // Construir el HTML de la tarjeta de propiedad
            const propiedadCard = document.createElement('div'); // <-- CORRECCIÓN: 'const' agregado
            propiedadCard.className = 'propiedad-card';
            propiedadCard.innerHTML = `
                <div class="imagenDeFondo-card">
                    <img src="${propiedad.imagenes && propiedad.imagenes.length > 0 ? propiedad.imagenes[0] : 'https://placehold.co/600x400/3b82f6/ffffff?text=Sin+Imagen'}" alt="${propiedad.titulo || 'Propiedad sin título'}">
                    <div class="propiedad-precio">USD ${propiedad.precio?.toLocaleString() || '0'}${propiedad.expensas > 0 ? ` + $${propiedad.expensas?.toLocaleString()} expensas` : ''}</div>
                    
                    <div class="propiedad-acciones">
                        <button class="eliminar-btn" data-id="${propiedadId}"><i data-lucide="trash-2"></i></button>
                    </div>
                </div>
                <div class="propiedad-informacion">
                    <div>
                        <h3>${propiedad.direccion || 'Dirección no disponible'}</h3>
                        <p class="propiedad-tipo">${propiedad.tipoDePropiedad || 'Tipo desconocido'} en ${propiedad.tipoDeServicio || 'Venta'} en ${propiedad.barrio || 'Barrio desconocido'}, ${propiedad.ubicacion || 'Ubicación desconocida'}</p>
                        <div class="propiedad-detalles">
                            <span>📏 ${propiedad.superficie || 0} m² cubie.</span>
                            <span>🛏️ ${propiedad.dormitorio || 'Dormitorios no especificados'}</span>
                            <span>🏠 ${propiedad.antiguedad || 'Antigüedad no especificada'}</span>
                        </div>
                        <p class="propiedad-descripcion">${propiedad.descripcion || 'No hay descripción disponible.'}</p>
                    </div>
                    <div>
                        <div class="propiedad-caracteristicas">
                            ${propiedad.caracteristicas && propiedad.caracteristicas.length > 0 
                                ? propiedad.caracteristicas.map(car => `<span>${car}</span>`).join('')
                                : '<span>Sin características</span>'
                            }
                        </div>
                        <div class="propiedad-estado">
                            <span class="${propiedad.estado === 'publicado' ? 'estado-activo' : 'estado-inactivo'}">${propiedad.estado || 'Estado desconocido'}</span>
                        </div>
                        </div>
                </div>
            `;

            // Agregar la tarjeta al contenedor
            listaDiv.appendChild(propiedadCard);

            // Agregar evento para eliminar propiedad
            const eliminarBtn = propiedadCard.querySelector('.eliminar-btn');
            if (eliminarBtn) {
                eliminarBtn.addEventListener('click', async () => {
                    const idToDelete = eliminarBtn.getAttribute('data-id'); 
                    
                    if (confirm('¿Estás seguro de que quieres eliminar esta propiedad? Esta acción no se puede deshacer.')) {
                        try {
                            const docRef = doc(db, 'propiedades', idToDelete); 
                            await deleteDoc(docRef); 
                            
                            alert('Propiedad eliminada exitosamente.');
                            loadUserProperties(userId);
                        } catch (error) {
                            console.error('Error al eliminar la propiedad:', error);
                            alert('Hubo un error al eliminar la propiedad. Por favor, inténtelo nuevamente.');
                        }
                    }
                });
            }
        });

        // Llamamos a Lucide para renderizar los iconos
        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }

    } catch (error) {
        console.error('Error al cargar las propiedades del usuario:', error);
        listaDiv.innerHTML = '';
        estadoDiv.innerHTML = '<p>Error al cargar tus propiedades. Por favor, inténtalo nuevamente.</p>';
        estadoDiv.style.display = 'block';
    }
}

// === EVENTO PARA BOTÓN DE PUBLICAR NUEVA PROPIEDAD ===

if (publicarNuevaBtn) {
    publicarNuevaBtn.addEventListener('click', () => {
        window.location.href = 'publicarPropiedad.html';
    });
}

// === LUCIDE ICONS ===
document.addEventListener('DOMContentLoaded', () => {
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
});