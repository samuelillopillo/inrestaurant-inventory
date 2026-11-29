// Datos iniciales 
const inventarioInicial = [
    { id: 1, nombre: "Carne de res", cantidad: 10, unidad: "pzas", minimo: 3, costo: 30 },
    { id: 2, nombre: "Pan de hamburguesa", cantidad: 10, unidad: "pzas", minimo: 4, costo: 8 },
    { id: 3, nombre: "Queso", cantidad: 8, unidad: "pzas", minimo: 2, costo: 6 },
    { id: 4, nombre: "Tortillas", cantidad: 20, unidad: "pzas", minimo: 6, costo: 1.5 }
];

// Recetas
const recetasIniciales = [
    {
        id: 101,
        nombre: "Hamburguesa de Queso",
        ingredientes: [
            { ingredienteId: 1, cantidad: 1}, // 1 Carne
            { ingredienteId: 2, cantidad: 1}, // 1 Pan
            { ingredienteId: 3, cantidad: 1} // 1 Queso
        ]
    },
    {
        id: 102,
        nombre: "Orden de Tacos (3 tacos)",
        ingredientes: [
            { ingredienteId: 1, cantidad: 1}, // 1 Carne
            { ingredienteId: 4, cantidad: 3} // 3 Tortillas
        ]
    }
];

// Cargar datos
let inventario = JSON.parse(localStorage.getItem("inventario")) || inventarioInicial;
let recetas = JSON.parse(localStorage.getItem("recetas")) || recetasIniciales;
let mermas = JSON.parse(localStorage.getItem("mermas")) || [];
let movimientos = JSON.parse(localStorage.getItem("movimientos")) || [];

// Funcion para guardar cambios
function guardarDatos() {
    localStorage.setItem("inventario", JSON.stringify(inventario));
    localStorage.setItem("recetas", JSON.stringify(recetas));
    localStorage.setItem("mermas", JSON.stringify(mermas));
    localStorage.setItem("movimientos", JSON.stringify(movimientos));
}

//H9 Evaluar estado d3e caducidad de un ingrediente
function evaluarCaducidad(fechaStr) {
    if (!fechaStr) {
        return { texto: "Sin fecha", clase: "", estado: "sin-fecha"};
    }

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    // Se agrega T00:00:00 para evitar desfaces de zona horaria
    const fechaCad = new Date(fechaStr + "T00:00:00");
    const diffMs = fechaCad - hoy;
    const dias = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    if (dias < 0) {
        return {texto: `${fechaStr} (Vencido)`, clase: "caducidad-vencida", estado: "vencido"};
    } else if (dias === 0) {
        return {texto: `${fechaStr} (Vence hoy)`, clase: "caducidad-pronto", estado: "pronto"};
    } else if (dias <= 3) {
        return {texto: `${fechaStr} (Vence en ${dias}d)`, clase: "caducidad-pronto", estado: "pronto"};
    } else {
        return {texto: fechaStr, clase: "", estado: "ok"};
    }
}

// Renderizar inventario, alertas (H3), filtros (H6) y caducidad (H9)
function renderizarInventario() {
    const tbody = document.getElementById("tabla-inventario");
    const alertasDiv = document.getElementById("alertas-stock");
    const alertasCadDiv = document.getElementById("alertas-caducidad");
    const textoBusqueda = document.getElementById("buscar-ing").value.trim().toLowerCase();
    const soloBajo = document.getElementById("filtro-bajo").checked;

    tbody.innerHTML = "";
    alertasDiv.innerHTML = "";
    alertasCadDiv.innerHTML = "";

    // Alertas de stock bajo (H3)
    const ingredientesBajos = inventario.filter(item => item.cantidad <= item.minimo);
    if (ingredientesBajos.length > 0) {
        const nombres = ingredientesBajos.map(item => `${item.nombre} (${item.cantidad} ${item.unidad})`).join(", ");
        alertasDiv.innerHTML = `<div class="alerta-roja">!ALERTA <strong>Stock bajo:</strong> Reabastecer ${nombres}</div>`;
    }

    // Alertas de caducidad (H9)
    const vencidos = inventario.filter(item => evaluarCaducidad(item.caducidad).estado === "vencido");
    const proximos = inventario.filter(item => evaluarCaducidad(item.caducidad).estado === "pronto");

    if (vencidos.length > 0) {
        const nombres = vencidos.map(i => `${i.nombre} (${i.caducidad})`).join(", ");
        alertasCadDiv.innerHTML += `<div class="alerta-roja">!CADUCADO <strong>Retirar de almacén:</strong> ${nombres}</div>`;
    }

    if (proximos.length > 0) {
        const nombres = proximos.map(i => `${i.nombre} (${i.caducidad})`).join(", ");
        alertasCadDiv.innerHTML += `<div class="alerta-amarilla">!PRÓXIMO A CADUCAR <strong>Usar primero:</strong> ${nombres}</div>`;
    }

    // Filtrado por nombre y/o stock bajo (H6)
    const inventarioFiltrado = inventario.filter(item => {
        const coincideNombre = item.nombre.toLowerCase().includes(textoBusqueda);
        const coincideStock = soloBajo ? item.cantidad <= item.minimo : true;
        return coincideNombre && coincideStock;
    });

    if (inventarioFiltrado.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="sin-resultados">No se encontraron ingredientes con ese filtro.</td></tr>`;
        return;
    }

    inventarioFiltrado.forEach(item => {
        const esBajo = item.cantidad <= item.minimo;
        const estadoTexto = esBajo ? "! Nivel minimo" : "Optimo";
        const claseEstado = esBajo ? "estado-bajo" : "estado-ok";
        const infoCad = evaluarCaducidad(item.caducidad);
        const costoUnit = (Number(item.costo) || 0).toFixed(2); // <-- Faltaba esta línea

        const fila = document.createElement("tr");
        fila.innerHTML = `
            <td>${item.nombre}</td>
            <td>${item.cantidad} ${item.unidad}</td>
            <td>${item.minimo} ${item.unidad}</td>
            <td>$${costoUnit}</td>
            <td class="${infoCad.clase}">${infoCad.texto}</td>
            <td class="${claseEstado}">${estadoTexto}</td>
            <td class="acciones-tabla">
                <button class="btn-editar" onclick="editarIngrediente(${item.id})">Editar</button>
                <button class="btn-eliminar" onclick="eliminarIngrediente(${item.id})">Eliminar</button>
            </td>
        `;
        tbody.appendChild(fila);
    });
}

// Eventos en tiempo real para el buscador y checkbox (H6)
document.getElementById("buscar-ing").addEventListener("input", renderizarInventario);
document.getElementById("filtro-bajo").addEventListener("change", renderizarInventario);

// H7 Editar y eliminar ingredientes
function editarIngrediente(id) {
    const ing = inventario.find(item => item.id === id);
    if (!ing) return;

    const nuevaCantidadStr = prompt(`Nueva cantidad para "${ing.nombre}" (${ing.unidad}):`, ing.cantidad);
    if (nuevaCantidadStr === null) return;

    const nuevoMinimoStr = prompt(`Nuevo nivel minimo para "${ing.nombre}" (${ing.unidad}):`, ing.minimo);
    if (nuevoMinimoStr === null) return;

    const nuevoCostoStr = prompt(`Costo unitario ($) para "${ing.nombre}" por ${ing.unidad}:`, ing.costo || 0);
    if (nuevoCostoStr === null) return;

    const nuevaCaducidad = prompt(`Fecha de caducidad (AAAA-MM-DD, dejar vacío para quitar):`, ing.caducidad || "");
    if (nuevaCaducidad === null) return;

    const nuevaCantidad = parseInt(nuevaCantidadStr);
    const nuevoMinimo = parseInt(nuevoMinimoStr);
    const nuevoCosto = parseFloat(nuevoCostoStr);

    if (
        isNaN(nuevaCantidad) || nuevaCantidad < 0 ||
        isNaN(nuevoMinimo) || nuevoMinimo < 1 ||
        isNaN(nuevoCosto) || nuevoCosto < 0
    ) {
        alert("Ingresa valores numéricos válidos (cantidad >= 0, mínimo >= 1 y costo >= 0).");
        return;
    }

    const diferencia = nuevaCantidad - ing.cantidad;
    ing.cantidad = nuevaCantidad;
    ing.minimo = nuevoMinimo;
    ing.costo = nuevoCosto;
    ing.caducidad = nuevaCaducidad.trim();

    if (diferencia !== 0) {
        const signo = diferencia > 0 ? "+" : "";
        registrarMovimiento("Ajuste", `${ing.nombre} (Edición manual)`, `${signo}${diferencia} ${ing.unidad}`);
    }

    guardarDatos();
    actualizarTodo();
}

function eliminarIngrediente(id) {
    const ing = inventario.find(item => item.id === id);
    if (!ing) return;

    const confirmar = confirm(`Seguro que deseas eliminar "${ing.nombre}" del inventario?`);
    if (!confirmar) return;

    inventario = inventario.filter(item => item.id !== id);
    guardarDatos();
    actualizarTodo();
}

//Registrar entrada de Ingredientes
const formEntrada = document.getElementById("form-entrada");

    formEntrada.addEventListener("submit", function(evento) {
        evento.preventDefault();

        const nombre = document.getElementById("nombre-ing").value.trim();
        const cantidad = parseInt(document.getElementById("cantidad-ing").value);
        const unidad = document.getElementById("unidad-ing").value.trim();
        const minimo = parseInt(document.getElementById("minimo-ing").value);
        const costo = parseFloat(document.getElementById("costo-ing").value) || 0;
        const caducidad = document.getElementById("caducidad-ing").value;

        const existente = inventario.find(
            item => item.nombre.toLowerCase() === nombre.toLowerCase()
        );

        if (existente) {
            existente.cantidad += cantidad;
            existente.minimo = minimo;
            existente.costo = costo;
            if (caducidad) {
                existente.caducidad = caducidad;
            }
        } else {
            const nuevoId = inventario.length > 0 ? Math.max(...inventario.map(i => i.id)) + 1 : 1;
            inventario.push({ id: nuevoId, nombre, cantidad, unidad, minimo, costo, caducidad: caducidad || "" });
        }

        registrarMovimiento("Entrada", nombre, `+${cantidad} ${unidad}`);

        guardarDatos();
        formEntrada.reset();
        actualizarTodo();
    });

// Verifica si alcanza el stock para preparar una receta
function hayIngredientesSuficientes(receta) {
    return receta.ingredientes.every(req => {
        const ing = inventario.find(item => item.id === req.ingredienteId);
        return ing && ing.cantidad >= req.cantidad;
    });
}

// Descuento automatico al preparar una receta
function prepararReceta(recetaId) {
    const receta = recetas.find(r => r.id === recetaId);
    if (!receta) return;

    if (!hayIngredientesSuficientes(receta)){
        alert(`No hay suficientes ingredientes para preparar: ${receta.nombre}`);
        return;
    }

    // Se descuenta cada ingrediente de la receta del inventario
    const resumen = [];
    receta.ingredientes.forEach(req => {
        const ing = inventario.find(item => item.id === req.ingredienteId);
        if (ing) {
            ing.cantidad -= req.cantidad;
            resumen.push(`-${req.cantidad} ${ing.unidad} ${ing.nombre}`);
        }
    });

    registrarMovimiento("Preparación", receta.nombre, resumen.join(", "));

    guardarDatos();
    actualizarTodo(); // Actualiza tabla, alertas, cocina y meseros
}

// H16: Calcular el costo total de producción de una receta
function calcularCostoReceta(receta) {
    return receta.ingredientes.reduce((total, req) => {
        const ing = inventario.find(item => item.id === req.ingredienteId);
        const costoUnit = ing && ing.costo ? ing.costo : 0;
        return total + (costoUnit * req.cantidad);
    }, 0);
}

function renderizarCocina() {
    const divCocina = document.getElementById("lista-cocina");
    divCocina.innerHTML = "";

    recetas.forEach(receta => {
        const disponible = hayIngredientesSuficientes(receta);
        const costoProduccion = calcularCostoReceta(receta);
        const precioSugerido = costoProduccion * 3;

        const tarjeta = document.createElement("div");
        tarjeta.className = "tarjeta-receta";

        tarjeta.innerHTML = `
            <strong>${receta.nombre}</strong>
            <div class="info-costo-receta">
                <span>Costo producción: <strong>$${costoProduccion.toFixed(2)}</strong></span>
                <span>Precio sugerido (x3): <strong>$${precioSugerido.toFixed(2)}</strong></span>
            </div>
            <div class="acciones-receta">
                <button onclick="prepararReceta(${receta.id})" ${!disponible ? "disabled" : ""}>
                    ${disponible ? "Preparar (- ingredientes)" : "Sin stock"}
                </button>
                <button class="btn-eliminar" onclick="eliminarReceta(${receta.id})">Eliminar</button>
            </div>
        `;
        divCocina.appendChild(tarjeta);
    });
}

//H8 Gestion de recetas desde la interfaz
let ingredientesTemp = [];

function renderizarSelectRecetas() {
    const select = document.getElementById("select-receta-ing");
    select.innerHTML = "";

    inventario.forEach(item => {
        const opcion = document.createElement("option");
        opcion.value = item.id;
        opcion.textContent = `${item.nombre} (${item.unidad})`;
        select.appendChild(opcion);
    });
}

function renderizarIngredientesTemp() {
    const lista = document.getElementById("lista-temp-ing");
    lista.innerHTML = "";

    ingredientesTemp.forEach((req, index) => {
        const ing = inventario.find(i => i.id === req.ingredienteId);
        const nombreIng = ing ? ing.nombre : "Desconocido";
        const li = document.createElement("li");
        li.textContent = `${nombreIng} x${req.cantidad}`;
        lista.appendChild(li);
    });
}

document.getElementById("btn-agregar-ing-receta").addEventListener("click", function() {
    const ingredienteId = parseInt(document.getElementById("select-receta-ing").value);
    const cantidad = parseInt(document.getElementById("cant-receta-ing").value);

    if (isNaN(ingredienteId) || isNaN(cantidad) || cantidad < 1) return;

    const yaAgregado = ingredientesTemp.find(i => i.ingredienteId === ingredienteId);
    if (yaAgregado) {
        yaAgregado.cantidad += cantidad;
    } else {
        ingredientesTemp.push({ ingredienteId, cantidad});
    }

    renderizarIngredientesTemp();
});

document.getElementById("form-receta").addEventListener("submit", function(evento) {
    evento.preventDefault();

    const nombre = document.getElementById("nombre-receta").value.trim();

    if (ingredientesTemp.length === 0) {
        alert("Agrega al menos un ingrediente a la receta antes de guardarla.");
        return;
    }

    const nuevoId = recetas.length > 0 ? Math.max(...recetas.map(r => r.id)) + 1 : 101;
    recetas.push({
        id: nuevoId,
        nombre: nombre,
        ingredientes : [...ingredientesTemp]
    });

    ingredientesTemp = [];
    guardarDatos();
    this.reset();
    renderizarIngredientesTemp();
    actualizarTodo();
});

function eliminarReceta(recetaId) {
    const receta = recetas.find(r => r.id === recetaId);
    if (!receta) return;

    if(!confirm(`Eliminar la receta "${receta.nombre}" del menu?`)) return;

    recetas = recetas.filter(r => r.id !== recetaId);
    guardarDatos();
    actualizarTodo();
}

// Pantalla de Meseros (disponibilidad en tiempo real)
function renderizarMeseros() {
    const divMeseros = document.getElementById("lista-meseros");
    divMeseros.innerHTML = "";

    recetas.forEach(receta => {
        const disponible = hayIngredientesSuficientes(receta);
        const tarjeta = document.createElement("div");
        tarjeta.className = disponible ? "mesero-disponible" : "mesero-agotado";

        tarjeta.innerHTML = `
            <span>${receta.nombre}</span> -
            <strong>${disponible ? "Disponible" : "Agotado"}</strong>
        `;
        divMeseros.appendChild(tarjeta);
    });
}

// Reporte de Mermas y Caducados
function renderizarSelectMermas() {
    const select = document.getElementById("select-merma-ing");
    select.innerHTML = "";

    inventario.forEach(item => {
        const opcion = document.createElement("option");
        opcion.value = item.id;
        opcion.textContent = `${item.nombre} (Stock: ${item.cantidad} ${item.unidad})`;
        select.appendChild(opcion);
    });
}

function renderizarMermas() {
    const lista = document.getElementById("lista-mermas");
    lista.innerHTML = "";

    if (mermas.length === 0) {
        lista.innerHTML = "<li>No hay mermas registradas esta semana.</li>";
        return;
    }

    mermas.forEach(merma => {
        const li = document.createElement("li");
        li.innerHTML = `
            <strong>${merma.fecha}</strong> - ${merma.ingrediente}:
            -${merma.cantidad} ${merma.unidad}
            <em>(${merma.motivo})</em>
        `;
        lista.appendChild(li);
    });
}

const formMerma = document.getElementById("form-merma");

formMerma.addEventListener("submit", function(evento) {
    evento.preventDefault();

    const ingredienteId = parseInt(document.getElementById("select-merma-ing").value);
    const cantidad = parseInt(document.getElementById("cantidad-merma").value);
    const motivo = document.getElementById("motivo-merma").value;

    const ing = inventario.find(item => item.id === ingredienteId);
    if (!ing) return;

    // No se puede perder mas de lo que hay es stock
    if (cantidad > ing.cantidad) {
        alert(`No puedes registrar ${cantidad} ${ing.unidad} de merma si solo hay ${ing.cantidad} en stock.`);
        return;
    }

    // se descuenta la perdida del inventario
    ing.cantidad -= cantidad;

    // Se guarda el registro con la fecha actual
    const fechaHoy = new Date().toLocaleDateString("es-MX");
    mermas.push({
        fecha: fechaHoy,
        ingrediente: ing.nombre,
        cantidad: cantidad,
        unidad: ing.unidad,
        motivo: motivo
    });

    registrarMovimiento("Merma", `${ing.nombre} (${motivo})`, `-${cantidad} ${ing.unidad}`);

    guardarDatos();
    formMerma.reset();
    actualizarTodo();
})

function obtenerPendientesCompra() {
    return inventario
        .filter(item => item.cantidad <= item.minimo)
        .map(item => ({
            ...item,
            sugerido: (item.minimo * 2) - item.cantidad
        }));
}

function renderizarListaCompras() {
    const lista = document.getElementById("lista-compras");
    const btnCopiar = document.getElementById("btn-copiar-compras");
    lista.innerHTML = "";

    const pendientes = obtenerPendientesCompra();

    if (pendientes.length === 0) {
        lista.innerHTML = `<li class="compras-vacio">Todo el inventario está en nivel óptimo. No hay compras pendientes.</li>`;
        btnCopiar.disabled = true;
        return;
    }

    btnCopiar.disabled = false;

    pendientes.forEach(item => {
        const li = document.createElement("li");
        li.innerHTML = `
        <div>
            <strong>${item.nombre}</strong> -
            Actual: ${item.cantidad} ${item.unidad} (Min: ${item.minimo}) |
            <strong>Pedir: ${item.sugerido} ${item.unidad}</strong>
        </div>
        <button class="btn-reabastecer" onclick="reabastecerIngrediente(${item.id}, ${item.sugerido})">
            + Recibir (${item.sugerido} ${item.unidad})
        </button>
        `;
        lista.appendChild(li);
    });
}

function reabastecerIngrediente(id, cantidadComprada) {
    const ing = inventario.find(item => item.id === id);
    if (!ing) return;

    ing.cantidad += cantidadComprada;

    registrarMovimiento("Entrada", `${ing.nombre} (Compra automática)`, `+${cantidadComprada} ${ing.unidad}`);

    guardarDatos();
    actualizarTodo();
}

document.getElementById("btn-copiar-compras").addEventListener("click", function() {
    const pendientes = obtenerPendientesCompra();
    if (pendientes.length === 0) return;

    const fecha = new Date().toLocaleDateString("es-MX");
    const lineas = pendientes.map(
        item => `- ${item.nombre}: Pedir ${item.sugerido} ${item.unidad} (actual: ${item.cantidad} ${item.unidad})`
    );
    const textoPedido = `Pedido de insumos (${fecha}):\n${lineas.join("\n")}`;

    navigator.clipboard.writeText(textoPedido)
        .then(() => alert("Lista de compras copiada al portapapeles."))
        .catch(() => alert(textoPedido));
});

//H11 Historial de movimeintos
function registrarMovimiento(tipo, detalle, cambio) {
    const fechaHora = new Date().toLocaleString("es-MX", {
        dateStyle: "short",
        timeStyle: "short"
    });

    // unshift agrega el movimiento más reciente al principio
    movimientos.unshift({
        fechaHora,
        tipo,
        detalle,
        cambio
    });
}

function renderizarKardex() {
    const tbody = document.getElementById("tabla-kardex");
    const filtro = document.getElementById("filtro-kardex").value;
    tbody.innerHTML = "";

    const filtrados = filtro === "Todos"
        ? movimientos
        : movimientos.filter(m => m.tipo === filtro);

    if (filtrados.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="sin-resultados">No hay movimientos registrados.</td></tr>`;
        return;
    }

    const clasesTipo = {
        "Entrada": "badge-entrada",
        "Preparacion": "badge-preparacion",
        "Merma": "badge-merma",
        "Ajuste": "badge-ajuste"
    };

    filtrados.forEach(mov => {
        const claseBadge = clasesTipo[mov.tipo] || "badge-ajuste";
        const fila = document.createElement("tr");
        fila.innerHTML = `
            <td>${mov.fechaHora}</td>
            <td><span class="badge-tipo ${claseBadge}">${mov.tipo}</span></td>
            <td>${mov.detalle}</td>
            <td>${mov.cambio}</td>
        `;
        tbody.appendChild(fila);
    });
}

document.getElementById("filtro-kardex").addEventListener("change", renderizarKardex);

//H13 Vistas por rol (pestañas)
function cambiarPestana(tabId) {
    const paneles = document.querySelectorAll("main .panel");
    const botones = document.querySelectorAll(".tab-btn");

    paneles.forEach(panel => {
        if (tabId === "todos" || panel.id === tabId) {
            panel.classList.remove("panel-oculto");
        } else {
            panel.classList.add("panel-oculto");
        }
    });

    botones.forEach(btn => {
        if (btn.dataset.tab === tabId) {
            btn.classList.add("activo");
        } else {
            btn.classList.remove("activo");
        }
    });

    localStorage.setItem("pestanaActiva", tabId);
}

document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.addEventListener("click" , function() {
        cambiarPestana(this.dataset.tab);
    });
});

function actualizarTodo() {
    renderizarInventario();
    renderizarCocina();
    renderizarSelectRecetas();
    renderizarMeseros();
    renderizarSelectMermas();
    renderizarMermas();
    renderizarListaCompras();
    renderizarKardex();
}

actualizarTodo();
cambiarPestana(localStorage.getItem("pestanaActiva") || "almacen");