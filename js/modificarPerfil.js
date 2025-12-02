import { app } from "./firebase-config.js";
import { getAuth, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js";
import { getFirestore, doc, getDoc, updateDoc } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";

const auth = getAuth(app);
const db = getFirestore(app);

// Referencias a elementos del DOM
const nombreInput = document.getElementById('input-nombre');
const apellidoInput = document.getElementById('input-apellido');
const emailDisplay = document.getElementById('perfil-email-display'); // Ahora es solo para mostrar (readonly)
const fechaDisplay = document.getElementById('perfil-fecha-display');
const form = document.getElementById('modificar-perfil-form');
const errorAlert = document.getElementById('alerta-error');
const successAlert = document.getElementById('alerta-exito');

function volverAlPerfil() {
    window.location.href = "perfil.html";
}

function cerrarSesion() {
    signOut(auth).then(() => {
        window.location.href = "index.html";
    }).catch((error) => {
        console.error("Error al cerrar sesión:", error);
        alert("Hubo un error al intentar cerrar sesión.");
    });
}

async function cargarDatosFormulario(user) {
    try {
        const userDocRef = doc(db, "usuarios", user.uid);
        const userDocSnap = await getDoc(userDocRef);

        if (userDocSnap.exists()) {
            const userData = userDocSnap.data();

            // Cargar nombre y apellido en los inputs
            nombreInput.value = userData.nombre || '';
            apellidoInput.value = userData.apellido || '';

            // Mostrar email (solo lectura, no editable)
            emailDisplay.textContent = user.email || 'No disponible';

            // Mostrar fecha de registro
            if (userData.fechaRegistro) {
                const date = new Date(userData.fechaRegistro);
                fechaDisplay.textContent = date.toLocaleDateString('es-ES', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                });
            } else {
                fechaDisplay.textContent = 'Fecha no disponible';
            }
        } else {
            console.warn("No se encontró el documento del usuario en Firestore.");
        }
    } catch (error) {
        console.error("Error al cargar los datos del perfil:", error);
    }
}

// --- Función para actualizar SOLO nombre y apellido en Firestore ---
async function handleProfileUpdate(e) {
    e.preventDefault();
    errorAlert.style.display = 'none';
    successAlert.style.display = 'none';

    const user = auth.currentUser;
    if (!user) {
        errorAlert.textContent = "Usuario no autenticado.";
        errorAlert.style.display = 'block';
        return;
    }

    const nuevoNombre = nombreInput.value.trim();
    const nuevoApellido = apellidoInput.value.trim();

    // Validación básica
    if (!nuevoNombre || !nuevoApellido) {
        errorAlert.textContent = "Por favor, completa todos los campos.";
        errorAlert.style.display = 'block';
        return;
    }

    try {
        // Actualizar solo nombre y apellido en Firestore
        const userDocRef = doc(db, "usuarios", user.uid);
        await updateDoc(userDocRef, {
            nombre: nuevoNombre,
            apellido: nuevoApellido
        });

        console.log("Perfil actualizado correctamente.");
        successAlert.style.display = 'block';
        setTimeout(() => successAlert.style.display = 'none', 3000);

    } catch (error) {
        console.error("Error al guardar cambios:", error);
        errorAlert.textContent = "Error al actualizar el perfil. Por favor, inténtalo más tarde.";
        errorAlert.style.display = 'block';
    }
}

// Escuchar cambios de autenticación
onAuthStateChanged(auth, (user) => {
    if (user) {
        cargarDatosFormulario(user);
    } else {
        window.location.href = "index.html";
    }
});

// Configurar eventos al cargar el DOM
document.addEventListener('DOMContentLoaded', () => {
    form.addEventListener('submit', handleProfileUpdate);
    document.querySelector('.volver-btn').addEventListener('click', volverAlPerfil);
    document.querySelector('.logout-btn').addEventListener('click', cerrarSesion);
});