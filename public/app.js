const API = "https://galeria-multimedia-6kbv.onrender.com/api/multimedia";
const URL_UPLOADS = "https://galeria-multimedia-6kbv.onrender.com/uploads/";

const formulario = document.getElementById("formulario");
const galeria = document.getElementById("galeria");

const id = document.getElementById("id");
const titulo = document.getElementById("titulo");
const descripcion = document.getElementById("descripcion");
const imagen = document.getElementById("imagen");
const audio = document.getElementById("audio");

const btnGuardar = document.getElementById("btnGuardar");
const btnCancelar = document.getElementById("btnCancelar");

let elementos = [];

async function cargar() {
  const res = await fetch(API);
  const datos = await res.json();

  elementos = datos;
  galeria.innerHTML = "";

  datos.forEach(item => {
    galeria.innerHTML += `
      <div class="card">

        <h2>${item.titulo}</h2>
        <p>${item.descripcion}</p>

        <img src="${URL_UPLOADS}${item.imagenUrl}" alt="${item.titulo}">

        <audio controls>
          <source src="${URL_UPLOADS}${item.audioUrl}">
        </audio>

        <button onclick="editar('${item._id}')">
          Editar
        </button>

        <button onclick="eliminar('${item._id}')">
          Eliminar
        </button>

      </div>
    `;
  });
}

formulario.addEventListener("submit", async (e) => {
  e.preventDefault();

  const formData = new FormData();

  formData.append("titulo", titulo.value);
  formData.append("descripcion", descripcion.value);

  if (imagen.files[0]) {
    formData.append("imagen", imagen.files[0]);
  }

  if (audio.files[0]) {
    formData.append("audio", audio.files[0]);
  }

  if (id.value === "") {
    await fetch(API, {
      method: "POST",
      body: formData
    });

    alert("Guardado correctamente");
  } else {
    await fetch(`${API}/${id.value}`, {
      method: "PUT",
      body: formData
    });

    alert("Actualizado correctamente");
  }

  limpiar();
  cargar();
});

function editar(idElemento) {
  const item = elementos.find(e => e._id === idElemento);

  id.value = item._id;
  titulo.value = item.titulo;
  descripcion.value = item.descripcion;

  btnGuardar.textContent = "Actualizar";
  btnCancelar.style.display = "block";

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

async function eliminar(idElemento) {
  const confirmar = confirm("¿Seguro que quieres eliminar este elemento?");

  if (confirmar) {
    await fetch(`${API}/${idElemento}`, {
      method: "DELETE"
    });

    alert("Eliminado correctamente");
    cargar();
  }
}

btnCancelar.addEventListener("click", limpiar);

function limpiar() {
  id.value = "";
  formulario.reset();

  btnGuardar.textContent = "Guardar";
  btnCancelar.style.display = "none";
}

cargar();