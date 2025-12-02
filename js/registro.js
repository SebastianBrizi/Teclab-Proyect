import { createUserWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js";
import { getFirestore, doc, setDoc } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";
import { auth, db } from './firebase-config.js';

document.addEventListener('DOMContentLoaded', function () {
    const formularioRegistro = document.querySelector('#formularioDeRegistro');
    if (!formularioRegistro) return;

    formularioRegistro.addEventListener('submit', async function (e) {
        e.preventDefault();

        const nombre = document.getElementById('nombreUsuario').value.trim();
        const apellido = document.getElementById('apellidoUsuario').value.trim();
        const email = document.getElementById('emailUsuario').value.trim();
        const password = document.getElementById('passwordUsuario').value;
        const confirmPassword = document.getElementById('confirm-passwordUsuario').value;
        const terms = document.getElementById('terms').checked;

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!nombre || !apellido) {
            alert("Por favor, completa tu nombre y apellido.");
            return;
        }
        if (!email || !emailRegex.test(email)) {
            alert("Por favor, ingresa un correo electrónico válido (ej: usuario@example.com).");
            return;
        }
        if (password.length < 8) {
            alert("La contraseña debe tener al menos 8 caracteres.");
            return;
        }
        if (password !== confirmPassword) {
            alert("Las contraseñas no coinciden.");
            return;
        }
        if (!terms) {
            alert("Debes aceptar los Términos y Condiciones.");
            return;
        }

        try {
            const credencialUsuario = await createUserWithEmailAndPassword(auth, email, password);
            const user = credencialUsuario.user;

            // Guardar perfil en Firestore
            await setDoc(doc(db, "usuarios", user.uid), {
                uid: user.uid,
                nombre: nombre,
                apellido: apellido,
                email: email,
                fechaRegistro: new Date(),
                rol: "usuario"
            });

            alert("¡Registro exitoso! Bienvenido/a, " + nombre + ".");
            window.location.href = 'login.html';

        } catch (error) {
            console.error("Error al registrar el usuario: ", error);
            let errorMessage = 'Ocurrió un error al registrar el usuario.';
            if (error.code === 'auth/email-already-in-use') {
                errorMessage = 'El correo electrónico ya está registrado.';
            } else if (error.code === 'auth/weak-password') {
                errorMessage = 'La contraseña es muy débil. Usa al menos 8 caracteres.';
            } else if (error.code === 'auth/invalid-email') {
                errorMessage = 'El formato del correo electrónico no es válido.';
            }
            alert(errorMessage);
        }
    });
});