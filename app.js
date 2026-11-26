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
