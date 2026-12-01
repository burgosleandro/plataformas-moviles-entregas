// ===== Configuración =====
// Pegá acá tu API key de https://api-ninjas.com (cuenta gratis)
const API_KEY = 'tC62hFUPSyW3zmHmas2H89mXDkbfFObF3IB5TrO1';
const URL_API = 'https://api.api-ninjas.com/v1/cats';
const POR_PAGINA = 20; // la API devuelve como máximo 20 resultados por pedido

// Cada filtro es un parámetro de la API.
// "todos" usa min_weight=1 porque la API exige al menos un parámetro.
const FILTROS = {
  todos: { min_weight: 1 },
  juguetones: { playfulness: 5 },
  ninos: { children_friendly: 5 },
  pocopelo: { shedding: 1 },
};

// ===== Estado =====
let filtroActual = FILTROS.todos;
let offset = 0;

// ===== Elementos del DOM =====
const grilla = document.getElementById('grilla');
const spinner = document.getElementById('spinner');
const btnMas = document.getElementById('btn-mas');
const modal = new bootstrap.Modal(document.getElementById('modal-detalle'));

// ===== Pedido a la API =====
async function pedirGatos(parametros) {
  const query = new URLSearchParams(parametros).toString();
  const respuesta = await fetch(`${URL_API}?${query}`, {
    headers: { 'X-Api-Key': API_KEY },
  });
  if (!respuesta.ok) {
    throw new Error(`La API respondió con error ${respuesta.status}`);
  }
  return respuesta.json();
}

// ===== Carga de datos =====
async function cargarGatos(reiniciar = false) {
  if (reiniciar) {
    offset = 0;
    grilla.innerHTML = '';
  }

  mostrarSpinner(true);
  btnMas.classList.add('d-none');

  try {
    const gatos = await pedirGatos({ ...filtroActual, offset });
    offset += gatos.length;
    dibujarCartas(gatos);

    if (offset === 0) {
      grilla.innerHTML = '<p class="text-secondary">No se encontraron gatos.</p>';
    }
    // Si vinieron 20, probablemente haya más
    if (gatos.length === POR_PAGINA) {
      btnMas.classList.remove('d-none');
    }
  } catch (error) {
    console.error(error);
  } finally {
    mostrarSpinner(false);
  }
}

// ===== Dibujo de las cartas =====
function dibujarCartas(gatos) {
  gatos.forEach((gato) => {
    const col = document.createElement('div');
    col.className = 'col';
    col.innerHTML = `
      <div class="card card-gato h-100">
        <img src="${gato.image_link}" class="card-img-top" alt="${gato.name}">
        <div class="card-body d-flex flex-column">
          <h5 class="card-title">${gato.name}</h5>
          <p class="card-text text-secondary small mb-3">Origen: ${gato.origin}</p>
          <button class="btn btn-primary mt-auto">Ver más</button>
        </div>
      </div>`;
    col.querySelector('button').addEventListener('click', () => mostrarDetalle(gato));
    grilla.appendChild(col);
  });
}

// ===== Detalle en el modal =====
function mostrarDetalle(gato) {
  document.getElementById('modal-titulo').textContent = gato.name;

  const caracteristicas = [
    ['Cariñoso con la familia', gato.family_friendly],
    ['Bueno con niños', gato.children_friendly],
    ['Bueno con otras mascotas', gato.other_pets_friendly],
    ['Juguetón', gato.playfulness],
    ['Inteligencia', gato.intelligence],
    ['Salud general', gato.general_health],
    ['Pérdida de pelo', gato.shedding],
    ['Facilidad de cepillado', gato.grooming],
  ];

  const filas = caracteristicas
    .map(([nombre, valor]) => `<tr><td>${nombre}</td><td>${valor}</td></tr>`)
    .join('');

  document.getElementById('modal-cuerpo').innerHTML = `
    <div class="row g-4">
      <div class="col-md-5">
        <img src="${gato.image_link}" alt="${gato.name}" class="img-detalle mb-3">
        <ul class="list-group">
          <li class="list-group-item"><strong>Origen:</strong> ${gato.origin}</li>
          <li class="list-group-item"><strong>Largo:</strong> ${gato.length}</li>
          <li class="list-group-item"><strong>Peso:</strong> ${gato.min_weight} a ${gato.max_weight} libras</li>
          <li class="list-group-item"><strong>Esperanza de vida:</strong> ${gato.min_life_expectancy} a ${gato.max_life_expectancy} años</li>
        </ul>
      </div>
      <div class="col-md-7">
        <h6>Características (1 a 5)</h6>
        <table class="table table-sm align-middle">
          <tbody>${filas}</tbody>
        </table>
      </div>
    </div>`;

  modal.show();
}

// ===== Utilidades =====
function mostrarSpinner(visible) {
  spinner.classList.toggle('d-none', !visible);
}

function marcarFiltroActivo(boton) {
  document.querySelectorAll('#filtros button').forEach((b) => b.classList.remove('active'));
  if (boton) boton.classList.add('active');
}

// ===== Eventos =====
document.querySelectorAll('#filtros button').forEach((boton) => {
  boton.addEventListener('click', () => {
    filtroActual = FILTROS[boton.dataset.filtro];
    marcarFiltroActivo(boton);
    cargarGatos(true);
  });
});

document.getElementById('form-busqueda').addEventListener('submit', (e) => {
  e.preventDefault();
  const texto = document.getElementById('input-busqueda').value.trim();
  if (texto === '') {
    filtroActual = FILTROS.todos;
    marcarFiltroActivo(document.querySelector('[data-filtro="todos"]'));
  } else {
    filtroActual = { name: texto };
    marcarFiltroActivo(null);
  }
  cargarGatos(true);
});

btnMas.addEventListener('click', () => cargarGatos());

// Carga inicial
cargarGatos(true);
