/*
 * ============================================================================
 * APLICACIÓN DE GESTIÓN DE TAREAS (TODO APP)
 * ============================================================================
 *
 * Esta aplicación frontend se comunica con una API REST para gestionar tareas.
 * Utiliza JavaScript moderno con async/await para manejar operaciones asíncronas
 * de forma clara y legible.
 *
 * CONCEPTOS CLAVE:
 * - API REST: Interfaz que permite comunicación entre cliente y servidor
 * - Async/Await: Sintaxis moderna para manejar operaciones asíncronas
 * - Fetch API: Herramienta nativa del navegador para hacer peticiones HTTP
 * - Manejo de errores: Try/catch para capturar y gestionar errores
 */

// ============================================================================
// CONFIGURACIÓN Y ESTADO GLOBAL
// ============================================================================

/*
 * API_URL: La dirección base de nuestra API REST
 *
 * ¿Qué es una API REST?
 * Es un servidor que expone "endpoints" (URLs) para realizar operaciones CRUD:
 * - GET /api/todos -> Obtener todas las tareas
 * - POST /api/todos -> Crear una nueva tarea
 * - PUT /api/todos/:id -> Actualizar una tarea existente
 * - DELETE /api/todos/:id -> Eliminar una tarea
 */
const API_URL = "http://127.0.0.1:5000/api/todos";

/*
 * ESTADO DE LA APLICACIÓN
 *
 * En aplicaciones frontend, el "estado" es la información que la aplicación
 * necesita recordar mientras está en ejecución. Aquí guardamos:
 *
 * - todos: Array con todas las tareas obtenidas del servidor
 * - currentFilter: Filtro activo ("all", "active", o "completed")
 *
 * Este estado se actualiza cuando el usuario interactúa con la aplicación
 * o cuando recibimos datos del servidor.
 */
let todos = [];
let currentFilter = "all";

/*
 * REFERENCIAS A ELEMENTOS DEL DOM
 *
 * El DOM (Document Object Model) es la representación en memoria de la página HTML.
 * Guardamos referencias a los elementos que vamos a manipular frecuentemente
 * para no tener que buscarlos cada vez (mejora el rendimiento).
 *
 * Estos elementos se obtienen una sola vez cuando la página carga.
 */
const addTodoForm = document.getElementById("addTodoForm");
const todoTitle = document.getElementById("todoTitle");
const todoDescription = document.getElementById("todoDescription");
const todoContainer = document.getElementById("todoContainer");
const emptyState = document.getElementById("emptyState");
const editModal = document.getElementById("editModal");
const editTodoForm = document.getElementById("editTodoForm");
const notification = document.getElementById("notification");

// ============================================================================
// INICIALIZACIÓN DE LA APLICACIÓN
// ============================================================================

/*
 * DOMContentLoaded: Evento que se dispara cuando el HTML está completamente cargado
 *
 * Es importante esperar a que el DOM esté listo antes de intentar manipular
 * elementos HTML. Si intentamos acceder a elementos antes de que existan,
 * obtendremos errores.
 *
 * Esta es la función de entrada principal de nuestra aplicación.
 */
document.addEventListener("DOMContentLoaded", () => {
  loadTodos(); // Cargar tareas desde el servidor
  setupEventListeners(); // Configurar todos los event listeners
});

/*
 * setupEventListeners: Configura todos los manejadores de eventos
 *
 * Los "event listeners" son funciones que se ejecutan cuando ocurre un evento
 * específico (click, submit, etc.). Separamos esta configuración en una función
 * para mantener el código organizado y legible.
 *
 * PATRÓN DE DISEÑO: Separación de responsabilidades
 * Esta función solo se encarga de "conectar" eventos con sus manejadores,
 * no contiene lógica de negocio.
 */
function setupEventListeners() {
  // Formulario de agregar tarea
  // El evento "submit" se dispara cuando el usuario envía el formulario
  addTodoForm.addEventListener("submit", handleAddTodo);

  // Formulario de editar tarea
  editTodoForm.addEventListener("submit", handleEditTodo);

  // Botones de filtro (All, Active, Completed)
  // Usamos querySelectorAll para obtener todos los botones con clase "filter-btn"
  // y forEach para añadir un listener a cada uno
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      // Actualizar el filtro actual basado en el atributo data-filter del botón
      currentFilter = e.target.dataset.filter;

      // Remover la clase "active" de todos los botones
      document
        .querySelectorAll(".filter-btn")
        .forEach((b) => b.classList.remove("active"));

      // Añadir la clase "active" solo al botón clickeado
      e.target.classList.add("active");

      // Re-renderizar las tareas con el nuevo filtro
      renderTodos();
    });
  });

  // Configuración del modal de edición
  // Múltiples formas de cerrar el modal para mejor UX:
  document.querySelector(".close").addEventListener("click", closeModal); // Botón X
  document.getElementById("cancelEdit").addEventListener("click", closeModal); // Botón Cancelar
  window.addEventListener("click", (e) => {
    // Click fuera del modal
    if (e.target === editModal) closeModal();
  });
}

// ============================================================================
// LLAMADAS A LA API (OPERACIONES ASÍNCRONAS)
// ============================================================================

/*
 * ¿QUÉ ES ASYNC/AWAIT?
 *
 * JavaScript es de un solo hilo, lo que significa que solo puede hacer una cosa
 * a la vez. Las operaciones de red (como llamadas a APIs) pueden tardar tiempo,
 * y no queremos que la aplicación se "congele" esperando.
 *
 * ASYNC/AWAIT es una sintaxis moderna que hace que el código asíncrono se vea
 * y se comporte como código síncrono, haciéndolo más fácil de leer y mantener.
 *
 * - async: Declara que una función es asíncrona y siempre retorna una Promise
 * - await: Pausa la ejecución hasta que la Promise se resuelva, pero sin bloquear
 *          el hilo principal (otras partes de la app siguen funcionando)
 *
 * ALTERNATIVA ANTIGUA (Callbacks/Promises):
 * fetch(API_URL)
 *   .then(response => response.json())
 *   .then(data => { ... })
 *   .catch(error => { ... })
 *
 * CON ASYNC/AWAIT (más legible):
 * const response = await fetch(API_URL);
 * const data = await response.json();
 */

/*
 * loadTodos: Carga todas las tareas desde el servidor
 *
 * FLUJO DE EJECUCIÓN:
 * 1. Hace una petición GET al servidor
 * 2. Espera la respuesta (await pausa aquí sin bloquear)
 * 3. Verifica si la respuesta fue exitosa (status 200-299)
 * 4. Convierte la respuesta JSON a un objeto JavaScript
 * 5. Actualiza el estado local y re-renderiza la UI
 *
 * MANEJO DE ERRORES:
 * - try/catch captura cualquier error que ocurra en el bloque try
 * - Errores pueden venir de: red caída, servidor no disponible, respuesta inválida
 * - Si hay error, mostramos una notificación al usuario
 *
 * ¿POR QUÉ ASYNC?
 * Porque fetch() retorna una Promise. Sin async/await tendríamos que usar
 * .then() y .catch(), que es menos legible para operaciones complejas.
 */
async function loadTodos() {
  try {
    // fetch() hace una petición HTTP GET por defecto
    // await pausa la ejecución hasta que el servidor responda
    const response = await fetch(API_URL);

    // response.ok es true si el status está entre 200-299
    // Si no es ok, lanzamos un error para ir al bloque catch
    if (!response.ok) throw new Error("Error al cargar las tareas");

    // response.json() también es asíncrono, convierte el JSON a objeto JS
    todos = await response.json();

    // Actualizar la interfaz con los nuevos datos
    renderTodos();
    updateCounts();
  } catch (error) {
    // Cualquier error en el bloque try llega aquí
    // Mostramos un mensaje amigable al usuario
    showNotification("Error al cargar las tareas: " + error.message, "error");
  }
}

/*
 * createTodo: Crea una nueva tarea en el servidor
 *
 * @param {Object} todoData - Objeto con title, description y completed
 * @returns {Promise<Object>} La tarea creada con su ID asignado por el servidor
 *
 * PETICIÓN HTTP POST:
 * - method: "POST" indica que queremos crear un nuevo recurso
 * - headers: Indica al servidor que enviamos JSON
 * - body: Los datos en formato JSON (string)
 *
 * FLUJO:
 * 1. Envía los datos al servidor
 * 2. El servidor crea la tarea en la base de datos
 * 3. El servidor retorna la tarea con su ID
 * 4. Añadimos la tarea al inicio del array local (unshift)
 * 5. Actualizamos la UI
 *
 * NOTA: unshift() añade al inicio del array, así las tareas nuevas
 * aparecen primero (orden cronológico inverso)
 */
async function createTodo(todoData) {
  try {
    // Configuración de la petición POST
    const response = await fetch(API_URL, {
      method: "POST", // Tipo de petición
      headers: {
        "Content-Type": "application/json", // Formato de los datos
      },
      body: JSON.stringify(todoData), // Convertir objeto a JSON string
    });

    // Verificar que la creación fue exitosa
    if (!response.ok) throw new Error("Error al crear la tarea");

    // Obtener la tarea creada (incluye el ID generado por el servidor)
    const newTodo = await response.json();

    // Actualizar el estado local: añadir al inicio del array
    todos.unshift(newTodo);

    // Actualizar la interfaz
    renderTodos();
    updateCounts();

    // Feedback positivo al usuario
    showNotification("✅ Tarea creada correctamente", "success");

    // Retornar la tarea por si el llamador la necesita
    return newTodo;
  } catch (error) {
    // Mostrar error al usuario
    showNotification("Error al crear la tarea: " + error.message, "error");

    // Re-lanzar el error para que el llamador pueda manejarlo si lo necesita
    throw error;
  }
}

/*
 * updateTodo: Actualiza una tarea existente en el servidor
 *
 * @param {number} id - ID de la tarea a actualizar
 * @param {Object} todoData - Datos a actualizar (puede ser parcial)
 * @returns {Promise<Object>} La tarea actualizada
 *
 * PETICIÓN HTTP PUT:
 * - PUT se usa para actualizar un recurso existente
 * - La URL incluye el ID: /api/todos/123
 * - Template literals (`${variable}`) permiten construir URLs dinámicas
 *
 * SINCRONIZACIÓN CLIENTE-SERVIDOR:
 * 1. Enviamos los cambios al servidor (fuente de verdad)
 * 2. El servidor actualiza la base de datos
 * 3. El servidor retorna la tarea actualizada
 * 4. Actualizamos nuestra copia local con los datos del servidor
 *
 * Este patrón asegura que cliente y servidor estén sincronizados.
 */
async function updateTodo(id, todoData) {
  try {
    // Template literal para construir la URL con el ID
    const response = await fetch(`${API_URL}/${id}`, {
      method: "PUT", // Actualizar recurso existente
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(todoData),
    });

    if (!response.ok) throw new Error("Error al actualizar la tarea");

    // Obtener la tarea actualizada del servidor
    const updatedTodo = await response.json();

    // Encontrar el índice de la tarea en nuestro array local
    const index = todos.findIndex((t) => t.id === id);

    // Si la encontramos, reemplazarla con la versión actualizada
    if (index !== -1) {
      todos[index] = updatedTodo;
    }

    // Actualizar la interfaz
    renderTodos();
    updateCounts();

    showNotification("✅ Tarea actualizada correctamente", "success");
    return updatedTodo;
  } catch (error) {
    showNotification("Error al actualizar la tarea: " + error.message, "error");
    throw error;
  }
}

/*
 * deleteTodo: Elimina una tarea del servidor
 *
 * @param {number} id - ID de la tarea a eliminar
 *
 * PETICIÓN HTTP DELETE:
 * - DELETE indica que queremos eliminar un recurso
 * - Solo necesitamos el ID en la URL, no enviamos body
 *
 * ACTUALIZACIÓN OPTIMISTA:
 * Después de confirmar que el servidor eliminó la tarea, la removemos
 * de nuestro array local usando filter(), que crea un nuevo array
 * sin el elemento eliminado.
 */
async function deleteTodo(id) {
  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "DELETE", // Eliminar recurso
    });

    if (!response.ok) throw new Error("Error al eliminar la tarea");

    // filter() crea un nuevo array excluyendo la tarea eliminada
    // Mantiene todas las tareas cuyo id NO sea igual al id eliminado
    todos = todos.filter((t) => t.id !== id);

    // Actualizar la interfaz
    renderTodos();
    updateCounts();

    showNotification("🗑️ Tarea eliminada correctamente", "success");
  } catch (error) {
    showNotification("Error al eliminar la tarea: " + error.message, "error");
    throw error;
  }
}

/*
 * toggleTodoComplete: Cambia el estado completado/pendiente de una tarea
 *
 * @param {number} id - ID de la tarea
 * @param {boolean} completed - Estado actual (se invertirá)
 *
 * FUNCIÓN DE CONVENIENCIA:
 * Esta función es un wrapper alrededor de updateTodo() que simplifica
 * el cambio de estado. Solo actualiza el campo 'completed'.
 *
 * NOTA: No re-lanza el error porque el error ya se muestra en updateTodo()
 */
async function toggleTodoComplete(id, completed) {
  try {
    // Llamar a updateTodo con el estado invertido
    await updateTodo(id, { completed: !completed });
  } catch (error) {
    // Log para debugging, pero no mostramos notificación
    // (updateTodo ya lo hace)
    console.error("Error al cambiar estado:", error);
  }
}

// ============================================================================
// MANEJADORES DE EVENTOS (EVENT HANDLERS)
// ============================================================================

/*
 * Los manejadores de eventos son funciones que responden a acciones del usuario.
 * Siguen el patrón: capturar evento -> validar -> ejecutar acción -> actualizar UI
 *
 * CONVENCIÓN DE NOMBRES: handle[Acción] para manejadores de eventos
 */

/*
 * handleAddTodo: Maneja el envío del formulario de nueva tarea
 *
 * @param {Event} e - Objeto del evento submit
 *
 * FLUJO:
 * 1. Prevenir comportamiento por defecto (recargar página)
 * 2. Obtener y limpiar datos del formulario
 * 3. Validar datos
 * 4. Enviar al servidor
 * 5. Limpiar formulario y dar feedback
 *
 * ¿POR QUÉ e.preventDefault()?
 * Por defecto, los formularios HTML recargan la página al enviarse.
 * Como somos una SPA (Single Page Application), queremos manejar
 * el envío con JavaScript sin recargar.
 *
 * ¿POR QUÉ trim()?
 * Elimina espacios en blanco al inicio y final. Evita que el usuario
 * cree tareas con solo espacios.
 */
async function handleAddTodo(e) {
  // Prevenir que el formulario recargue la página
  e.preventDefault();

  // Obtener valores del formulario y limpiar espacios
  const title = todoTitle.value.trim();
  const description = todoDescription.value.trim();

  // Validación: el título es obligatorio
  if (!title) {
    showNotification("El título es obligatorio", "error");
    return; // Salir temprano si la validación falla
  }

  try {
    // Crear la tarea en el servidor (operación asíncrona)
    await createTodo({
      title,
      description,
      completed: false, // Las tareas nuevas siempre empiezan pendientes
    });

    // Si llegamos aquí, la tarea se creó exitosamente
    // Limpiar el formulario para la siguiente tarea
    todoTitle.value = "";
    todoDescription.value = "";

    // Devolver el foco al campo de título para mejor UX
    todoTitle.focus();
  } catch (error) {
    // Si createTodo lanza un error, lo capturamos aquí
    // createTodo ya mostró la notificación, solo logueamos
    console.error("Error:", error);
  }
}

/*
 * handleEditTodo: Maneja el envío del formulario de edición
 *
 * @param {Event} e - Objeto del evento submit
 *
 * DIFERENCIAS CON handleAddTodo:
 * - Obtiene datos de campos diferentes (modal de edición)
 * - Necesita el ID de la tarea a actualizar
 * - Cierra el modal después de actualizar
 * - Puede cambiar el estado completed
 *
 * NOTA: parseInt() convierte el string del input a número
 */
async function handleEditTodo(e) {
  e.preventDefault();

  // Obtener datos del formulario de edición
  const id = parseInt(document.getElementById("editTodoId").value);
  const title = document.getElementById("editTodoTitle").value.trim();
  const description = document
    .getElementById("editTodoDescription")
    .value.trim();
  const completed = document.getElementById("editTodoCompleted").checked;

  // Validación
  if (!title) {
    showNotification("El título es obligatorio", "error");
    return;
  }

  try {
    // Actualizar la tarea en el servidor
    await updateTodo(id, { title, description, completed });

    // Si fue exitoso, cerrar el modal
    closeModal();
  } catch (error) {
    // El error ya se manejó en updateTodo
    console.error("Error:", error);
  }
}

/*
 * handleDeleteTodo: Maneja la eliminación de una tarea
 *
 * @param {number} id - ID de la tarea a eliminar
 *
 * PATRÓN DE CONFIRMACIÓN:
 * Antes de operaciones destructivas (eliminar), siempre pedimos confirmación
 * al usuario. confirm() muestra un diálogo nativo del navegador.
 *
 * NOTA: Esta función NO es async porque solo llama a deleteTodo()
 * y no necesita esperar su resultado.
 */
function handleDeleteTodo(id) {
  // confirm() retorna true si el usuario acepta, false si cancela
  if (confirm("¿Estás seguro de que quieres eliminar esta tarea?")) {
    deleteTodo(id); // Solo eliminar si el usuario confirmó
  }
}

/*
 * openEditModal: Abre el modal de edición con los datos de una tarea
 *
 * @param {Object} todo - Objeto de la tarea a editar
 *
 * FLUJO:
 * 1. Rellenar los campos del formulario con los datos actuales
 * 2. Mostrar el modal
 *
 * NOTA: Usamos || "" para el description porque puede ser null/undefined
 * y queremos mostrar un string vacío en ese caso.
 */
function openEditModal(todo) {
  // Rellenar el formulario con los datos actuales de la tarea
  document.getElementById("editTodoId").value = todo.id;
  document.getElementById("editTodoTitle").value = todo.title;
  document.getElementById("editTodoDescription").value = todo.description || "";
  document.getElementById("editTodoCompleted").checked = todo.completed;

  // Mostrar el modal (cambiar display de none a block)
  editModal.style.display = "block";
}

/*
 * closeModal: Cierra el modal de edición
 *
 * Simple pero importante: ocultar el modal cambiando su display a "none"
 */
function closeModal() {
  editModal.style.display = "none";
}

// ============================================================================
// FUNCIONES DE RENDERIZADO (UI)
// ============================================================================

/*
 * El renderizado es el proceso de convertir datos (estado) en elementos visuales
 * (HTML). Estas funciones son responsables de actualizar la interfaz cuando
 * el estado cambia.
 *
 * PATRÓN: Estado -> Renderizado -> DOM
 * Cada vez que cambia el estado (todos), llamamos a renderTodos() para
 * reflejar esos cambios en la pantalla.
 */

/*
 * renderTodos: Función principal de renderizado
 *
 * RESPONSABILIDADES:
 * 1. Obtener las tareas filtradas según el filtro activo
 * 2. Mostrar estado vacío si no hay tareas
 * 3. Generar HTML para cada tarea
 * 4. Insertar el HTML en el DOM
 *
 * TÉCNICA: Template Literals y map()
 * - Template literals (``) permiten HTML multi-línea con interpolación ${variable}
 * - map() transforma cada tarea en un string HTML
 * - join("") une todos los strings en uno solo
 *
 * SEGURIDAD: Usamos escapeHtml() para prevenir XSS (Cross-Site Scripting)
 * Si un usuario ingresa <script>alert('hack')</script> como título,
 * escapeHtml() lo convierte en texto seguro.
 *
 * NOTA: innerHTML reemplaza todo el contenido. Para listas grandes,
 * técnicas como Virtual DOM (React) son más eficientes, pero para
 * esta aplicación simple, innerHTML es suficiente.
 */
function renderTodos() {
  // Obtener solo las tareas que coinciden con el filtro actual
  const filteredTodos = getFilteredTodos();

  // Si no hay tareas, mostrar el estado vacío
  if (filteredTodos.length === 0) {
    todoContainer.innerHTML = "";
    emptyState.style.display = "block";
    return; // Salir temprano, no hay nada que renderizar
  }

  // Ocultar el estado vacío si hay tareas
  emptyState.style.display = "none";

  // Generar HTML para todas las tareas
  // map() transforma cada objeto todo en un string HTML
  todoContainer.innerHTML = filteredTodos
    .map(
      (todo) => `
        <div class="todo-item ${todo.completed ? "completed" : ""}">
            <div class="todo-checkbox">
                <input
                    type="checkbox"
                    ${todo.completed ? "checked" : ""}
                    onchange="toggleTodoComplete(${todo.id}, ${todo.completed})"
                >
            </div>
            <div class="todo-content">
                <h3 class="todo-title">${escapeHtml(todo.title)}</h3>
                ${todo.description ? `<p class="todo-description">${escapeHtml(todo.description)}</p>` : ""}
                <span class="todo-date">Creada: ${formatDate(todo.created_at)}</span>
            </div>
            <div class="todo-actions">
                <button
                    class="btn-icon btn-edit"
                    onclick="openEditModal(${JSON.stringify(todo).replace(/"/g, '"')})"
                    title="Editar"
                >
                    ✏️
                </button>
                <button
                    class="btn-icon btn-delete"
                    onclick="handleDeleteTodo(${todo.id})"
                    title="Eliminar"
                >
                    🗑️
                </button>
            </div>
        </div>
    `,
    )
    .join(""); // join("") convierte el array de strings en un solo string
}

/*
 * getFilteredTodos: Filtra las tareas según el filtro activo
 *
 * @returns {Array} Array de tareas filtradas
 *
 * FILTROS:
 * - "all": Todas las tareas
 * - "active": Solo tareas pendientes (!completed)
 * - "completed": Solo tareas completadas
 *
 * MÉTODO filter():
 * Crea un nuevo array con los elementos que pasan la condición.
 * No modifica el array original (inmutabilidad).
 *
 * Ejemplo: [1,2,3,4].filter(n => n > 2) -> [3,4]
 */
function getFilteredTodos() {
  switch (currentFilter) {
    case "active":
      // Retornar solo tareas no completadas
      return todos.filter((t) => !t.completed);
    case "completed":
      // Retornar solo tareas completadas
      return todos.filter((t) => t.completed);
    default:
      // Retornar todas las tareas
      return todos;
  }
}

/*
 * updateCounts: Actualiza los contadores en los botones de filtro
 *
 * PROPÓSITO:
 * Mostrar al usuario cuántas tareas hay en cada categoría.
 * Esto mejora la UX dando información visual inmediata.
 *
 * CÁLCULO:
 * - all: Longitud total del array
 * - active: Contar tareas donde completed es false
 * - completed: Contar tareas donde completed es true
 *
 * textContent vs innerHTML:
 * Usamos textContent porque solo insertamos texto (números),
 * no HTML. Es más seguro y rápido.
 */
function updateCounts() {
  const all = todos.length;
  const active = todos.filter((t) => !t.completed).length;
  const completed = todos.filter((t) => t.completed).length;

  // Actualizar el texto de cada contador
  document.getElementById("countAll").textContent = all;
  document.getElementById("countActive").textContent = active;
  document.getElementById("countCompleted").textContent = completed;
}

// ============================================================================
// FUNCIONES UTILITARIAS (HELPERS)
// ============================================================================

/*
 * Funciones pequeñas y reutilizables que realizan tareas específicas.
 * Siguen el principio de "hacer una cosa y hacerla bien".
 */

/*
 * showNotification: Muestra una notificación temporal al usuario
 *
 * @param {string} message - Mensaje a mostrar
 * @param {string} type - Tipo de notificación: "success", "error", "info"
 *
 * FUNCIONAMIENTO:
 * 1. Actualizar el texto de la notificación
 * 2. Añadir clases CSS para estilo y animación
 * 3. Después de 3 segundos, remover la clase "show" (oculta con animación)
 *
 * setTimeout():
 * Ejecuta una función después de un delay (en milisegundos).
 * 3000ms = 3 segundos
 *
 * PARÁMETROS POR DEFECTO:
 * type = "info" significa que si no se pasa el segundo parámetro,
 * usará "info" como valor por defecto.
 */
function showNotification(message, type = "info") {
  notification.textContent = message;
  notification.className = `notification ${type} show`;

  // Ocultar la notificación después de 3 segundos
  setTimeout(() => {
    notification.classList.remove("show");
  }, 3000);
}

/*
 * formatDate: Formatea una fecha ISO a formato legible en español
 *
 * @param {string} dateString - Fecha en formato ISO (ej: "2024-03-27T10:30:00Z")
 * @returns {string} Fecha formateada (ej: "27 de marzo de 2024, 10:30")
 *
 * Date API:
 * JavaScript tiene un objeto Date nativo para trabajar con fechas.
 * toLocaleDateString() formatea la fecha según el idioma y opciones.
 *
 * OPCIONES:
 * - year: "numeric" -> 2024
 * - month: "long" -> marzo
 * - day: "numeric" -> 27
 * - hour/minute: "2-digit" -> 10:30
 *
 * LOCALIZACIÓN:
 * "es-ES" indica español de España. Esto afecta el formato y los nombres
 * de los meses.
 */
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString("es-ES", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/*
 * escapeHtml: Escapa caracteres HTML para prevenir XSS
 *
 * @param {string} text - Texto que puede contener HTML peligroso
 * @returns {string} Texto con HTML escapado
 *
 * SEGURIDAD XSS (Cross-Site Scripting):
 * Si un usuario malicioso ingresa: <script>alert('hack')</script>
 * Y lo insertamos directamente con innerHTML, el script se ejecutaría.
 *
 * SOLUCIÓN:
 * Crear un elemento temporal, asignar el texto con textContent
 * (que automáticamente escapa HTML), y luego leer innerHTML.
 *
 * TRANSFORMACIÓN:
 * <script>alert('hack')</script>
 * se convierte en:
 * <script>alert('hack')</script>
 *
 * Esto se muestra como texto, no se ejecuta como código.
 *
 * TÉCNICA INTELIGENTE:
 * Usamos el navegador mismo para hacer el escape, en lugar de
 * implementar nuestra propia lógica de reemplazo de caracteres.
 */
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text; // textContent escapa automáticamente
  return div.innerHTML; // innerHTML retorna el texto escapado
}

// Made with Bob
