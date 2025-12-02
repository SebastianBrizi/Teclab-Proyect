import { db, auth, storage } from './firebase-config.js';
import { ref, uploadBytesResumable, getDownloadURL } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-storage.js";
import { collection, addDoc } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";

// Elementos del DOM
const form = document.getElementById('publicar-propiedad-form');
const perfilLogoutContainer = document.getElementById('perfil-logout-buttons');
const imagenesPreview = document.getElementById('imagenes-preview');

// Mostrar/ocultar botones de perfil según autenticación
auth.onAuthStateChanged((user) => {
  perfilLogoutContainer.style.display = user ? 'flex' : 'none';
});

// Función para previsualizar imágenes
function previewImages(input) {
  imagenesPreview.innerHTML = '';
  const files = input.files;
  if (files && files.length > 0) {
    for (let i = 0; i < files.length; i++) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = document.createElement('img');
        img.src = e.target.result;
        img.style.width = '100px';
        img.style.height = '100px';
        img.style.objectFit = 'cover';
        img.style.margin = '5px';
        img.style.borderRadius = '4px';
        img.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
        imagenesPreview.appendChild(img);
      };
      reader.readAsDataURL(files[i]);
    }
  }
}

// Asignar evento 'change' al input de imágenes
document.addEventListener('DOMContentLoaded', () => {
  const imagenesInput = document.getElementById('imagenes');
  imagenesInput.addEventListener('change', () => {
    previewImages(imagenesInput);
  });
});

// Manejador de envío del formulario
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const user = auth.currentUser;
  if (!user) {
    alert("Debes iniciar sesión para publicar una propiedad.");
    return;
  }

  try {
    // Obtener valores del formulario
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
    const rangoDePrecio = document.getElementById('rangoDePrecio')?.value || '';

    const checkboxes = document.querySelectorAll('input[name="caracteristicas"]:checked');
    const caracteristicas = Array.from(checkboxes).map(cb => cb.value);

    const imagenesFiles = Array.from(document.getElementById('imagenes').files);

    // Validación básica
    if (!titulo || !descripcion || isNaN(precio) || isNaN(superficie)) {
      alert('Por favor, complete todos los campos obligatorios.');
      return;
    }

    // Subir imágenes a Firebase Storage
    const imagenesUrls = [];
    if (imagenesFiles.length > 0) {
      for (const file of imagenesFiles) {
        const fileName = `${Date.now()}_${file.name}`;
        const storageRef = ref(storage, `propiedades/${fileName}`);
        await uploadBytesResumable(storageRef, file);
        const url = await getDownloadURL(storageRef);
        imagenesUrls.push(url);
      }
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
      rangoDePrecio,
      caracteristicas,
      imagenes: imagenesUrls,
      userId: user.uid,
      userEmail: user.email,
      fechaPublicacion: new Date(),
      estado: 'publicado'
    };

    // Guardar en Firestore
    const docRef = await addDoc(collection(db, 'propiedades'), nuevaPropiedad);
    console.log('Propiedad publicada con ID:', docRef.id);

    // Éxito
    alert('¡Propiedad publicada exitosamente!');
    form.reset();
    imagenesPreview.innerHTML = '';

  } catch (error) {
    console.error('Error al publicar la propiedad:', error);
    alert('Hubo un error al publicar la propiedad. Por favor, inténtelo nuevamente.');
  }
});

// Botón de cancelar
document.querySelector('.btn-cancelar')?.addEventListener('click', () => {
  if (confirm('¿Estás seguro de que quieres cancelar? Se perderán todos los datos.')) {
    form.reset();
    imagenesPreview.innerHTML = '';
  }
});