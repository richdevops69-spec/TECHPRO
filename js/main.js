/* ===============================
   CONFIGURACIÓN INICIAL
=================================*/
let carrito = JSON.parse(localStorage.getItem("carrito")) || [];

// Función para poner comas y signo de pesos a los precios (Formato México)
function formatearPrecio(cantidad) {
    return new Intl.NumberFormat('es-MX', {
        style: 'currency',
        currency: 'MXN',
    }).format(cantidad);
}

/* ===============================
   LÓGICA DE PRODUCTOS (PRODUCTOS.HTML)
=================================*/

// Ir a la página de detalle
function verDetalle(nombre, precio, imagen) {
    const producto = { nombre, precio, imagen };
    localStorage.setItem("productoDetalle", JSON.stringify(producto));
    // IMPORTANTE: Asegúrate que tu archivo se llame producto-detalle.html
    window.location.href = "producto-detalle.html"; 
}

// Agregar directo desde la lista de productos
function agregarAlCarrito(nombre, precio) {
    let productoExistente = carrito.find(p => p.nombre === nombre);
    if (productoExistente) {
        productoExistente.cantidad += 1;
    } else {
        carrito.push({ nombre, precio, cantidad: 1 });
    }
    localStorage.setItem("carrito", JSON.stringify(carrito));
    alert("✅ " + nombre + " agregado al carrito");
}

// Buscador por texto en tiempo real
function buscarProducto() {
    let input = document.getElementById('inputBusqueda').value.toLowerCase();
    let productos = document.querySelectorAll('.producto');
    productos.forEach(producto => {
        let nombre = producto.querySelector('h3').innerText.toLowerCase();
        producto.style.display = nombre.includes(input) ? "block" : "none";
    });
}

// Filtro por categorías (Select)
function filtrarCategoria(categoria) {
    let productos = document.querySelectorAll(".producto");
    productos.forEach(prod => {
        if (categoria === "todos") {
            prod.style.display = "block";
        } else {
            prod.style.display = prod.dataset.categoria === categoria ? "block" : "none";
        }
    });
}

/* ===============================
   LÓGICA DE DETALLE (PRODUCTO-DETALLE.HTML)
=================================*/

function cargarDetalle() {
    const producto = JSON.parse(localStorage.getItem("productoDetalle"));
    const contenedor = document.getElementById("detalle");
    
    if (!producto || !contenedor) return;

    contenedor.innerHTML = `
        <div class="detalle-card" style="display:flex; gap:30px; padding:20px; align-items:center; flex-wrap:wrap; justify-content:center;">
            <div class="detalle-img">
                <img src="img/${producto.imagen}" style="max-width:300px; border-radius:10px; border: 2px solid #00c3ff;">
            </div>
            <div class="detalle-info" style="color:white; max-width:400px;">
                <h2 style="font-size:2rem; margin-bottom:10px;">${producto.nombre}</h2>
                <p style="font-size:1.8rem; color:#00c3ff; font-weight:bold;">${formatearPrecio(producto.precio)}</p>
                <p style="margin:15px 0; color:#ccc;">Equipo de alta gama garantizado por TECHPRO. Disponible para entrega inmediata en México.</p>
                
                <div class="cantidad-container" style="margin:20px 0; display:flex; align-items:center; gap:15px;">
                    <button onclick="cambiarCantidad(-1)" style="padding:10px 15px; cursor:pointer;">-</button>
                    <input type="text" id="cantidad" value="1" readonly style="width:50px; text-align:center; font-size:18px; background:#111827; color:white; border:1px solid #374151;">
                    <button onclick="cambiarCantidad(1)" style="padding:10px 15px; cursor:pointer;">+</button>
                </div>

                <button onclick="agregarCarritoDetalle('${producto.nombre}', ${producto.precio}, '${producto.imagen}')" 
                        style="background:#00c3ff; color:white; border:none; padding:15px 30px; border-radius:8px; cursor:pointer; font-weight:bold; width:100%;">
                    🛒 Agregar al carrito
                </button>
            </div>
        </div>
    `;
}

function cambiarCantidad(valor) {
    let input = document.getElementById("cantidad");
    let cantidad = parseInt(input.value) + valor;
    if (cantidad >= 1) input.value = cantidad;
}

function agregarCarritoDetalle(nombre, precio, imagen) {
    let cantidad = parseInt(document.getElementById("cantidad").value);
    let productoExistente = carrito.find(p => p.nombre === nombre);

    if (productoExistente) {
        productoExistente.cantidad += cantidad;
    } else {
        carrito.push({ nombre, precio, imagen, cantidad });
    }

    localStorage.setItem("carrito", JSON.stringify(carrito));
    alert("✅ " + cantidad + " unidad(es) de " + nombre + " agregadas.");
}

/* ===============================
   LÓGICA DEL CARRITO (CARRITO.HTML)
=================================*/

function cargarCarrito() {
    let contenedor = document.getElementById('carrito');
    if (!contenedor) return;

    let datosCarrito = JSON.parse(localStorage.getItem('carrito')) || [];
    
    if (datosCarrito.length === 0) {
        contenedor.innerHTML = "<p style='color:white; font-size:1.2rem;'>Tu carrito está vacío.</p>";
        return;
    }

    let html = '<ul style="list-style:none; padding:0; color:white;">';
    let total = 0;

    datosCarrito.forEach((item, index) => {
        let subtotal = item.precio * (item.cantidad || 1);
        html += `
            <li style="border-bottom:1px solid #374151; padding:15px; display:flex; justify-content:space-between; align-items:center;">
                <div>
                    <strong style="color:#00c3ff;">${item.nombre}</strong> <br>
                    ${item.cantidad || 1} x ${formatearPrecio(item.precio)}
                </div>
                <div style="text-align:right;">
                    <span style="display:block; margin-bottom:5px; font-weight:bold;">${formatearPrecio(subtotal)}</span>
                    <button onclick="eliminarProducto(${index})" style="background:#ef4444; color:white; border:none; border-radius:5px; padding:5px 10px; cursor:pointer; font-size:12px;">Eliminar</button>
                </div>
            </li>`;
        total += subtotal;
    });

    html += `</ul><h3 style="margin-top:20px; color:white; text-align:right; font-size:1.5rem;">Total a pagar: <span style="color:#00c3ff;">${formatearPrecio(total)}</span></h3>`;
    
    // Mensaje para WhatsApp
    let mensajeWA = "Hola TECHPRO, me interesa comprar: " + datosCarrito.map(i => `${i.nombre} (x${i.cantidad || 1})`).join(", ") + ". Total: " + formatearPrecio(total);
    
    html += `<br>
    <button onclick="finalizarPedido('${mensajeWA}')" 
        style="background:#25d366; color:white; padding:18px 25px; border:none; border-radius:8px; cursor:pointer; font-weight:bold; width:100%; font-size:18px; margin-top:10px;">
        🚀 Enviar pedido por WhatsApp y finalizar
    </button>`;
    
    contenedor.innerHTML = html;
}

function eliminarProducto(index) {
    carrito.splice(index, 1);
    localStorage.setItem("carrito", JSON.stringify(carrito));
    cargarCarrito();
}

function vaciarCarrito() {
    if(confirm("¿Estás seguro de que quieres limpiar todo el carrito?")) {
        localStorage.removeItem("carrito");
        carrito = [];
        cargarCarrito();
    }
}

/* ===============================
   FINALIZAR COMPRA Y CIERRE
=================================*/
function finalizarPedido(mensaje) {
    const numeroTel = "528113129130";
    const urlWA = `https://wa.me/${numeroTel}?text=${encodeURIComponent(mensaje)}`;
    
    // 1. Abrir WhatsApp
    window.open(urlWA, '_blank');

    // 2. Limpiar todo
    localStorage.removeItem("carrito");
    carrito = [];

    // 3. Regresar al inicio con aviso
    setTimeout(() => {
        alert("¡Gracias por tu pedido! Serás redirigido al inicio.");
        window.location.href = "index.html";
    }, 1000);
}





/* =================================================
   LÓGICA BLINDADA MENÚ TECHPRO (CORREGIDO)
================================================= */
function activarMenu() {
    // Buscamos los elementos
    const menuBtn = document.getElementById('mobile-menu-btn');
    const navMenu = document.getElementById('nav-menu');

    // Verificamos que existan antes de asignar el evento
    if (menuBtn && navMenu) {
        // Limpiamos cualquier evento anterior para evitar duplicados
        menuBtn.onclick = null;

        menuBtn.onclick = function(e) {
            e.preventDefault();
            e.stopPropagation(); // Evita que el click "atraviese" el botón
            navMenu.classList.toggle('active');
            
            // Opcional: animar las rayitas si usas la clase 'open'
            menuBtn.classList.toggle('open'); 
            
            console.log("Menú TechPro: " + (navMenu.classList.contains('active') ? "Abierto" : "Cerrado"));
        };

        // Cerrar el menú automáticamente al hacer click en cualquier link
        const links = navMenu.querySelectorAll('a');
        links.forEach(link => {
            link.onclick = () => {
                navMenu.classList.remove('active');
                menuBtn.classList.remove('open');
            };
        });
    }
}

// SEGURIDAD: Ejecutar cuando el HTML esté totalmente cargado
if (document.readyState === "complete" || document.readyState === "interactive") {
    activarMenu();
} else {
    document.addEventListener("DOMContentLoaded", activarMenu);
}

// Refuerzo para asegurar que funcione en todos los navegadores móviles
window.addEventListener('load', activarMenu);