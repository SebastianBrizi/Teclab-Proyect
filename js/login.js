import { signInWithEmailAndPassword } from 'https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js';
import { getFirestore, doc, getDoc } from 'https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js';
import { auth, db } from './firebase-config.js';

async function validateLogin(e) {
    e.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    // Validación básica de campos
    if (!email || !password) {
        alert("Por favor, completa todos los campos.");
        return;
    }

    try {
        // 1. Iniciar sesión en Firebase Authentication
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // 2. Obtener el perfil del usuario desde Firestore
        const userDoc = await getDoc(doc(db, "usuarios", user.uid));

        let nombreMostrar = "Usuario";

        if (userDoc.exists()) {
            const userData = userDoc.data();
            nombreMostrar = userData.nombre || "Usuario";
            // Opcional: guardar datos en localStorage para usar en otras páginas
            localStorage.setItem('userData', JSON.stringify(userData));
        } else {
            console.warn("Advertencia: perfil de usuario no encontrado en Firestore.");
        }

        // 3. Mensaje de bienvenida y redirección
        alert(`¡Inicio de sesión exitoso! Bienvenido, ${nombreMostrar}.`);
        window.location.href = 'index.html'; // Cambia esta ruta si tu página principal se llama distinto

    } catch (error) {
        console.error("Error al iniciar sesión:", error);
        let errorMessage = "Ocurrió un error al iniciar sesión.";

        switch (error.code) {
            case 'auth/user-not-found':
                errorMessage = "No se encontró una cuenta con ese correo electrónico.";
                break;
            case 'auth/wrong-password':
                errorMessage = "La contraseña es incorrecta.";
                break;
            case 'auth/invalid-email':
                errorMessage = "El formato del correo electrónico no es válido.";
                break;
            case 'auth/user-disabled':
                errorMessage = "La cuenta ha sido deshabilitada.";
                break;
            case 'auth/too-many-requests':
                errorMessage = "Demasiados intentos fallidos. Intenta más tarde.";
                break;
            default:
                errorMessage = "Error desconocido. Por favor, inténtalo de nuevo.";
        }

        alert(errorMessage);
    }
}

// Configuración de eventos cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function () {
    const loginForm = document.getElementById('login-formulario');
    if (loginForm) {
        loginForm.addEventListener('submit', validateLogin);
    }

    // Botones de redes sociales (placeholders)
    document.getElementById('facebook-btn')?.addEventListener('click', (e) => {
        e.preventDefault();
        alert("Iniciar sesión con Facebook (próximamente).");
    });

    document.getElementById('google-btn')?.addEventListener('click', (e) => {
        e.preventDefault();
        alert("Iniciar sesión con Google (próximamente).");
    });

    // Enlaces
    document.getElementById('forgot-password')?.addEventListener('click', (e) => {
        e.preventDefault();
        window.location.href = 'recuperacionDecontrasenia.html';
    });

    document.getElementById('signup-now')?.addEventListener('click', (e) => {
        e.preventDefault();
        window.location.href = 'registro.html';
    });
});