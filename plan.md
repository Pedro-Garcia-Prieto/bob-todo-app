# 📋 Plan de Desarrollo: Aplicación de Tareas Flask + JavaScript

## 1. Estructura de Directorios del Proyecto

```
lab1/
├── backend/
│   ├── app.py                 # Aplicación principal Flask
│   ├── models.py              # Modelos de base de datos
│   ├── config.py              # Configuración de la aplicación
│   ├── requirements.txt       # Dependencias Python
│   └── todos.db              # Base de datos SQLite (se genera automáticamente)
│
└── frontend/
    ├── index.html            # Página principal
    ├── styles.css            # Estilos CSS
    ├── app.js                # Lógica JavaScript
    └── package.json          # Ya existe
```

## 2. API Endpoints Necesarios

| Método | Endpoint          | Descripción                    |
| ------ | ----------------- | ------------------------------ |
| GET    | `/api/todos`      | Obtener todas las tareas       |
| GET    | `/api/todos/<id>` | Obtener una tarea específica   |
| POST   | `/api/todos`      | Crear una nueva tarea          |
| PUT    | `/api/todos/<id>` | Actualizar una tarea existente |
| DELETE | `/api/todos/<id>` | Eliminar una tarea             |

### Formato de datos JSON:

```json
{
  "id": 1,
  "title": "Título de la tarea",
  "description": "Descripción opcional",
  "completed": false,
  "created_at": "2026-03-27T15:00:00"
}
```

## 3. Esquema de Base de Datos

### Tabla: `todos`

| Campo         | Tipo         | Descripción                           |
| ------------- | ------------ | ------------------------------------- |
| `id`          | INTEGER      | Clave primaria, autoincremental       |
| `title`       | VARCHAR(200) | Título de la tarea (obligatorio)      |
| `description` | TEXT         | Descripción detallada (opcional)      |
| `completed`   | BOOLEAN      | Estado de completado (default: False) |
| `created_at`  | DATETIME     | Fecha de creación (automática)        |

### Diagrama de la base de datos:

```mermaid
erDiagram
    TODOS {
        int id PK
        string title
        text description
        boolean completed
        datetime created_at
    }
```

## 4. Stack Tecnológico Recomendado

### Backend:

- **Flask** 3.0+ - Framework web minimalista
- **Flask-CORS** - Manejo de CORS para peticiones cross-origin
- **Flask-SQLAlchemy** - ORM para gestión de base de datos
- **SQLite** - Base de datos ligera sin configuración adicional

### Frontend:

- **HTML5** - Estructura semántica
- **CSS3** - Estilos modernos con Flexbox/Grid
- **JavaScript Vanilla** - Sin frameworks adicionales (fetch API para peticiones)

### Dependencias Python (requirements.txt):

```
Flask==3.0.0
Flask-CORS==4.0.0
Flask-SQLAlchemy==3.1.1
```

## 5. Arquitectura de la Aplicación

```mermaid
graph LR
    A[Frontend HTML/CSS/JS] -->|HTTP Requests| B[Flask API]
    B -->|SQLAlchemy ORM| C[SQLite Database]
    C -->|Query Results| B
    B -->|JSON Response| A
```

## 6. Flujo de Trabajo de la Aplicación

```mermaid
sequenceDiagram
    participant U as Usuario
    participant F as Frontend
    participant A as Flask API
    participant D as SQLite DB

    U->>F: Carga la página
    F->>A: GET /api/todos
    A->>D: SELECT * FROM todos
    D-->>A: Lista de tareas
    A-->>F: JSON con tareas
    F-->>U: Muestra tareas

    U->>F: Crea nueva tarea
    F->>A: POST /api/todos
    A->>D: INSERT INTO todos
    D-->>A: Confirmación
    A-->>F: Tarea creada
    F-->>U: Actualiza UI
```

## 7. Características Principales

### Backend:

- API RESTful con Flask
- Validación de datos
- Manejo de errores HTTP apropiados
- CORS configurado para desarrollo local

### Frontend:

- Interfaz responsive
- Operaciones CRUD en tiempo real
- Feedback visual para acciones del usuario
- Manejo de errores de red

### Base de Datos:

- Persistencia con SQLite
- Migraciones automáticas con SQLAlchemy
- Timestamps automáticos

## 8. Configuración de Desarrollo

**Puerto Backend:** `http://localhost:5000`  
**Puerto Frontend:** Abrir `index.html` directamente en el navegador o usar un servidor local

## 9. Lista de Tareas para Implementación

1. ✅ Configurar estructura de directorios del proyecto
2. ⏳ Configurar entorno virtual de Python y dependencias del backend
3. ⏳ Crear esquema de base de datos SQLite
4. ⏳ Implementar modelos de datos con SQLAlchemy
5. ⏳ Crear endpoints de API REST para operaciones CRUD
6. ⏳ Configurar CORS en Flask para permitir peticiones del frontend
7. ⏳ Crear estructura HTML básica del frontend
8. ⏳ Implementar lógica JavaScript para consumir la API
9. ⏳ Añadir estilos CSS para la interfaz de usuario
10. ⏳ Probar la aplicación completa

---

## 🎯 Próximos Pasos

Este plan está listo para ser implementado. Se recomienda cambiar al modo **Code** para comenzar con la implementación siguiendo la lista de tareas definida.
