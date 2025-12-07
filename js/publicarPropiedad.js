import { db, auth } from './firebase-config.js';
import { collection, addDoc } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";
import { signOut } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js";

// === FUNCIONES DE REDIRECCIÓN Y CIERRE DE SESIÓN ===

function redirectToProfile() {
  window.location.href = 'perfil.html';
}

async function handleLogout() {
  try {
    await signOut(auth);
    console.log("Sesión cerrada correctamente.");
    // Opcional: redirigir a la home o login tras cerrar sesión
    window.location.href = 'index.html';
  } catch (error) {
    console.error("Error al cerrar sesión:", error);
    alert("Error al cerrar sesión. Inténtalo de nuevo.");
  }
}

// === MANEJO DEL ESTADO DE AUTENTICACIÓN ===

// Elementos del DOM
const form = document.getElementById('publicar-propiedad-form');
const perfilLogoutContainer = document.getElementById('perfil-logout-buttons');

// Escuchar cambios en la autenticación
auth.onAuthStateChanged((user) => {
  if (user) {
    // Usuario autenticado: mostrar botones de perfil/logout
    perfilLogoutContainer.style.display = 'flex';
    setupProfileAndLogoutButtons();
  } else {
    // No autenticado: ocultar y redirigir
    perfilLogoutContainer.style.display = 'none';
    alert("Debes iniciar sesión para acceder a esta página.");
    window.location.href = 'login.html';
  }
});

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

// === FUNCIONALIDAD DEL FORMULARIO (sin Firebase Storage) ===

form?.addEventListener('submit', async (e) => {
  e.preventDefault();

  const user = auth.currentUser;
  if (!user) {
    alert("Debes iniciar sesión para publicar una propiedad.");
    return;
  }

  try {
    const titulo = document.getElementById('titulo').value.trim();
    const descripcion = document.getElementById('descripcion').value.trim();
    const tipoDeServicio = document.getElementById('tipoDeServicio').value;
    const tipoDePropiedad = document.getElementById('tipoDePropiedad').value;
    const ubicacion = document.getElementById('ubicacion').value;
    const barrio = document.getElementById('barrio').value;
    const direccion = document.getElementById('direccion').value.trim();
    const precio = parseFloat(document.getElementById('precio').value);
    const expensas = parseFloat(document.getElementById('expensas').value) || 0;
    const superficie = parseFloat(document.getElementById('superficie').value);
    const dormitorio = document.getElementById('dormitorio').value;
    const antiguedad = document.getElementById('antiguedad').value;

    const checkboxes = document.querySelectorAll('input[name="caracteristicas"]:checked');
    const caracteristicas = Array.from(checkboxes).map(cb => cb.value);

    // ✅ Procesar URLs de imágenes (una por línea)
    const urlsInput = document.getElementById('imagenes-urls')?.value || '';
    const imagenes = urlsInput
      .split('\n')
      .map(url => url.trim())
      .filter(url => url && url.startsWith('http'));

    // Validación básica
    if (!titulo || !descripcion || isNaN(precio) || isNaN(superficie)) {
      alert('Por favor, complete todos los campos obligatorios.');
      return;
    }

    // Objeto de propiedad
    const nuevaPropiedad = {
      titulo,
      descripcion,
      tipoDeServicio,
      tipoDePropiedad,
      ubicacion,
      barrio,
      direccion,
      precio,
      expensas,
      superficie,
      dormitorio,
      antiguedad,
      caracteristicas,
      imagenes,
      userId: user.uid,
      userEmail: user.email,
      fechaPublicacion: new Date(),
      estado: 'publicado'
    };

    // Guardar en Firestore
    const docRef = await addDoc(collection(db, 'propiedades'), nuevaPropiedad);
    console.log('Propiedad publicada con ID:', docRef.id);

    alert('¡Propiedad publicada exitosamente!');
    form.reset();

  } catch (error) {
    console.error('Error al publicar la propiedad:', error);
    alert('Hubo un error al publicar la propiedad. Por favor, inténtelo nuevamente.');
  }
});

// Botón de cancelar
document.querySelector('.btn-cancelar')?.addEventListener('click', () => {
  if (confirm('¿Estás seguro de que quieres cancelar? Se perderán todos los datos.')) {
    form?.reset();
  }
});

// === LUCIDE ICONS (si lo usas en esta página) ===
document.addEventListener('DOMContentLoaded', () => {
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }
});