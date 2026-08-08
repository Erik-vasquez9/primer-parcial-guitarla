import { db } from '../db.js';

const catalogo = document.querySelector('#catalogo');
const cantidadCarrito = document.querySelector('#cantidad-carrito');
const abrirCarrito = document.querySelector('#abrir-carrito');
const cerrarCarrito = document.querySelector('#cerrar-carrito');
const carritoPanel = document.querySelector('#carrito-panel');
const carritoFondo = document.querySelector('#carrito-fondo');
const listaCarrito = document.querySelector('#lista-carrito');
const totalCarrito = document.querySelector('#total-carrito');

const carrito = [];

function crearTarjetaGuitarra(guitarra) {
  const tarjeta = document.createElement('article');
  tarjeta.classList.add('guitarra');

  const imagen = document.createElement('img');
  imagen.classList.add('guitarra__imagen');
  imagen.src = `img/${guitarra.image}.jpg`;
  imagen.alt = `Guitarra ${guitarra.name}`;
  imagen.loading = 'lazy';

  const contenido = document.createElement('div');
  contenido.classList.add('guitarra__contenido');

  const nombre = document.createElement('h3');
  nombre.classList.add('guitarra__nombre');
  nombre.textContent = guitarra.name;

  const descripcion = document.createElement('p');
  descripcion.classList.add('guitarra__descripcion');
  descripcion.textContent = guitarra.description;

  const precio = document.createElement('p');
  precio.classList.add('guitarra__precio');
  precio.textContent = `$${guitarra.price}`;

  const boton = document.createElement('button');
  boton.classList.add('guitarra__boton');
  boton.type = 'button';
  boton.dataset.id = guitarra.id;
  boton.textContent = 'AGREGAR AL CARRITO';

  contenido.appendChild(nombre);
  contenido.appendChild(descripcion);
  contenido.appendChild(precio);
  contenido.appendChild(boton);

  tarjeta.appendChild(imagen);
  tarjeta.appendChild(contenido);

  return tarjeta;
}

function renderizarCatalogo() {
  const fragmento = document.createDocumentFragment();

  db.forEach((guitarra) => {
    const tarjeta = crearTarjetaGuitarra(guitarra);
    fragmento.appendChild(tarjeta);
  });

  catalogo.appendChild(fragmento);
}

function abrirPanelCarrito() {
  carritoPanel.classList.add('carrito-panel--visible');
  carritoPanel.setAttribute('aria-hidden', 'false');
  carritoFondo.hidden = false;
}

function cerrarPanelCarrito() {
  carritoPanel.classList.remove('carrito-panel--visible');
  carritoPanel.setAttribute('aria-hidden', 'true');
  carritoFondo.hidden = true;
}

function calcularTotalArticulos() {
  return carrito.reduce((total, producto) => total + producto.cantidad, 0);
}

function calcularTotalPagar() {
  return carrito.reduce((total, producto) => total + producto.price * producto.cantidad, 0);
}

function limpiarCarrito() {
  while (listaCarrito.firstChild) {
    listaCarrito.removeChild(listaCarrito.firstChild);
  }
}

function crearProductoCarrito(producto) {
  const item = document.createElement('article');
  item.classList.add('carrito-producto');

  const imagen = document.createElement('img');
  imagen.classList.add('carrito-producto__imagen');
  imagen.src = `img/${producto.image}.jpg`;
  imagen.alt = `Guitarra ${producto.name}`;

  const contenido = document.createElement('div');

  const nombre = document.createElement('h3');
  nombre.classList.add('carrito-producto__nombre');
  nombre.textContent = producto.name;

  const precio = document.createElement('p');
  precio.classList.add('carrito-producto__precio');
  precio.textContent = `Precio: $${producto.price}`;

  const subtotal = document.createElement('p');
  subtotal.classList.add('carrito-producto__subtotal');
  subtotal.textContent = `Subtotal: $${producto.price * producto.cantidad}`;

  const acciones = document.createElement('div');
  acciones.classList.add('carrito-producto__acciones');

  const disminuir = document.createElement('button');
  disminuir.classList.add('carrito-producto__boton');
  disminuir.type = 'button';
  disminuir.dataset.id = producto.id;
  disminuir.dataset.accion = 'disminuir';
  disminuir.textContent = '-';

  const cantidad = document.createElement('span');
  cantidad.classList.add('carrito-producto__cantidad');
  cantidad.textContent = producto.cantidad;

  const aumentar = document.createElement('button');
  aumentar.classList.add('carrito-producto__boton');
  aumentar.type = 'button';
  aumentar.dataset.id = producto.id;
  aumentar.dataset.accion = 'aumentar';
  aumentar.textContent = '+';

  acciones.appendChild(disminuir);
  acciones.appendChild(cantidad);
  acciones.appendChild(aumentar);

  contenido.appendChild(nombre);
  contenido.appendChild(precio);
  contenido.appendChild(subtotal);
  contenido.appendChild(acciones);

  item.appendChild(imagen);
  item.appendChild(contenido);

  return item;
}

function renderizarCarrito() {
  limpiarCarrito();

  if (carrito.length === 0) {
    const mensaje = document.createElement('p');
    mensaje.classList.add('carrito-vacio');
    mensaje.textContent = 'El carrito está vacío.';
    listaCarrito.appendChild(mensaje);
  } else {
    const fragmento = document.createDocumentFragment();

    carrito.forEach((producto) => {
      fragmento.appendChild(crearProductoCarrito(producto));
    });

    listaCarrito.appendChild(fragmento);
  }

  cantidadCarrito.textContent = calcularTotalArticulos();
  totalCarrito.textContent = `$${calcularTotalPagar()}`;
}

function agregarAlCarrito(id) {
  const guitarra = db.find((producto) => producto.id === id);
  const productoEnCarrito = carrito.find((producto) => producto.id === id);

  if (productoEnCarrito) {
    productoEnCarrito.cantidad += 1;
  } else {
    carrito.push({
      ...guitarra,
      cantidad: 1
    });
  }

  renderizarCarrito();
  abrirPanelCarrito();
}

function actualizarCantidad(id, accion) {
  const producto = carrito.find((item) => item.id === id);

  if (!producto) {
    return;
  }

  if (accion === 'aumentar') {
    producto.cantidad += 1;
  }

  if (accion === 'disminuir') {
    producto.cantidad -= 1;
  }

  const indice = carrito.findIndex((item) => item.id === id);

  if (producto.cantidad <= 0) {
    carrito.splice(indice, 1);
  }

  renderizarCarrito();
}

catalogo.addEventListener('click', (evento) => {
  if (!evento.target.classList.contains('guitarra__boton')) {
    return;
  }

  agregarAlCarrito(Number(evento.target.dataset.id));
});

listaCarrito.addEventListener('click', (evento) => {
  if (!evento.target.classList.contains('carrito-producto__boton')) {
    return;
  }

  actualizarCantidad(Number(evento.target.dataset.id), evento.target.dataset.accion);
});

abrirCarrito.addEventListener('click', abrirPanelCarrito);
cerrarCarrito.addEventListener('click', cerrarPanelCarrito);
carritoFondo.addEventListener('click', cerrarPanelCarrito);

renderizarCatalogo();
renderizarCarrito();
