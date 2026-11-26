// Datos iniciales 
const inventarioInicial = [
    { id: 1, nombre: "Carne de res", cantidad: 10, unidad: "pzas", minimo: 3},
    { id: 2, nombre: "Pan de hamburguesa", cantidad: 10, unidad: "pzas", minimo: 4},
    { id: 3, nombre: "Queso", cantidad: 8, unidad: "pzas", minimo: 2},
    { id: 4, nombre: "Totillas", cantidad: 20, unidad: "pzas", minimo: 6}
];

// Recetas
const recetas = [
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
let mermas = JSON.parse(localStorage.getItem("mermas")) || [];

// Funcion para guardar cambios
function guardarDatos() {
    localStorage.setItem("inventario", JSON.stringify(inventario));
    localStorage.setItem("mermas", JSON.stringify(mermas));
}

// Renderizar inventario y alertas de nivel minimo
function renderizarInventario() {
    const tbody = document.getElementById("tabla-inventario");
    const alertasDiv = document.getElementById("alertas-stock");

    // Se limpia el contenido previo para no duplicar filas al actualizar
    tbody.innerHTML = "";
    alertasDiv.innerHTML = "";

    // Filtrar los ingredientes que esten en o por denajo de su minimo
    const ingredientesBajos = inventario.filter(item => item.cantidad <= item.minimo);

    if (ingredientesBajos.length > 0) {
        const nombres = ingredientesBajos.map(item => `${item.nombre} (${item.cantidad} ${item.unidad})`).join(", ");
        alertasDiv.innerHTML = `<div class="alerta-roja">!ALERTA <strong>Stock bajo:</strong> Reabastecer ${nombres}</div>`;
    }

    inventario.forEach(item => {
        const esBajo = item.cantidad <= item.minimo;
        const estadoTexto = esBajo ? "! Nivel minimo" : "Optimo";
        const claseEstado = esBajo ? "estado-bajo" : "estado-ok";

        const fila = document.createElement("tr");
        fila.innerHTML = `
            <td>${item.nombre}</td>
            <td>${item.cantidad} ${item.unidad}</td>
            <td>${item.minimo} ${item.unidad}</td>
            <td class="${claseEstado}">${estadoTexto}</td>
        `;
        tbody.appendChild(fila);
    });
}

//Registrar entrada de Ingredientes
const formEntrada = document.getElementById("form-entrada");

    formEntrada.addEventListener("submit", function(evento) {
        evento.preventDefault(); //Evita que se recargue la pagina al enviar el formulario

        // Lee los valores escritos por el jefe de cocina
        const nombre = document.ElementById("nombre-ing").value.trim();
        const cantidad = parseInt(document.getElementById("cantidad-ing").value);
        const unidad = document.getElementById("unidad-ing").value.trim();
        const minimo = pasrseInt(document.getElementById("minimo-ing").value);

        // Verifica si el ingrediente ya existe
        const existente = inventario.find(
            item => item.nombre.toLowerCase() === nombre.toLowerCase()
        );

        if (existente) {
            // si ya existe se suma la nueva entrada y se actualiza su minimo
            existente.cantidad += cantidad;
            existente.minimo = minimo;
        } else {
            // si es nuevo se genera un ID y se agrega al inventario
            const nuevoId = inventario.lenth > 0 ? Math.max(...inventario.map(i => i.id)) + 1 : 1;
            inventario.push({ id: nuevoId, nombre, cantidad, unidad, minimo});
        }

        // Guardar cambios y actualizar la tabla
        guardarDatos();
        formEntrada.reset();
        renderizarInventario();
});

// Llamada incial para que la tabla se muestre al cargar la pagina
renderizarInventario();
