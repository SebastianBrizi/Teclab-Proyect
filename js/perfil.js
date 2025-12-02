import { app } from "./firebase-config.js";

import { getAuth, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";

const auth = getAuth(app);
const db = getFirestore(app);

/**
 * 1. Carga los datos del usuario logueado desde Firestore y los muestra en el HTML.
 * @param {string} userId El UID del usuario autenticado.
 */
async function cargarDatosPerfil(userId) {
    try {
        // Referencia al documento del usuario en la colección 'usuarios'
        const userDocRef = doc(db, "usuarios", userId);
        const userDocSnap = await getDoc(userDocRef);

        if (userDocSnap.exists()) {
            const userData = userDocSnap.data();

            // Asignar los datos del documento a los elementos del HTML
            document.getElementById('perfil-nombre').textContent = userData.nombre || 'N/A';
            document.getElementById('perfil-apellido').textContent = userData.apellido || 'N/A';
            document.getElementById('perfil-email').textContent = userData.email || 'N/A';
            document.getElementById('perfil-estado').textContent = 'Activo'; // O el estado que desees mostrar

            // Formatear la fecha de registro si existe
            if (userData.fechaRegistro) {
                // El timestamp está en formato de texto ISO, lo convertimos a objeto Date para formatear
                const date = new Date(userData.fechaRegistro);
                // Opcionalmente, puedes usar toLocaleDateString para un formato más legible
                document.getElementById('perfil-fecha').textContent = date.toLocaleDateString('es-ES', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                });
            } else {
                document.getElementById('perfil-fecha').textContent = 'Fecha no disponible';
            }

        } else {
            console.warn("No se encontró el documento del usuario en Firestore.");
            // Si el documento no existe, se podría mostrar un mensaje de error o datos por defecto.
        }
    } catch (error) {
        console.error("Error al cargar los datos del perfil:", error);
    }
}

function cerrarSesion() {
    signOut(auth).then(() => {
        console.log("Sesión cerrada. Redirigiendo a index.html");
        window.location.href = "index.html";

    }).catch((error) => {
        console.error("Error al cerrar sesión:", error);
        alert("Hubo un error al intentar cerrar sesión.");
    });
}

function irAModificarPerfil() {
    window.location.href = "modificarPerfil.html";
}


// Listener para el estado de autenticación
onAuthStateChanged(auth, (user) => {
    if (user) {
        // El usuario está logueado, cargamos sus datos.
        console.log("Usuario autenticado. UID:", user.uid);
        cargarDatosPerfil(user.uid);
    } else {
        // El usuario no está logueado, lo redirigimos a la página de inicio o login.
        console.warn("Usuario no autenticado. Redirigiendo a index.html");
        window.location.href = "index.html";
    }
});

// Asignar eventos a los botones
document.addEventListener('DOMContentLoaded', () => {

    // Botón de Cerrar Sesión
    const logoutBtn = document.querySelector('.logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', cerrarSesion);
    }

    // Botón de Modificar Perfil
    const modificarBtn = document.querySelector('.modificar-btn');
    if (modificarBtn) {
        modificarBtn.addEventListener('click', irAModificarPerfil);
    }

});