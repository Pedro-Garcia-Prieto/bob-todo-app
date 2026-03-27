# 📝 Aplicación de Tareas - Flask + JavaScript

Una aplicación web completa para gestionar tareas con un backend Flask y frontend JavaScript vanilla.

## 🚀 Características

- ✅ Crear, leer, actualizar y eliminar tareas (CRUD completo)
- ✅ Interfaz de usuario moderna y responsive
- ✅ Filtros por estado (todas, pendientes, completadas)
- ✅ Persistencia de datos con SQLite
- ✅ API RESTful
- ✅ Notificaciones en tiempo real

## 📋 Requisitos Previos

- Python 3.8 o superior
- pip (gestor de paquetes de Python)
- Navegador web moderno

## 🛠️ Instalación

### 1. Clonar o descargar el proyecto

```bash
cd lab1
```

### 2. Configurar el Backend

#### Crear entorno virtual (recomendado)

**En macOS/Linux:**

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
```

**En Windows:**

```bash
cd backend
python -m venv venv
venv\Scripts\activate
```

#### Instalar dependencias

```bash
pip install -r requirements.txt
```

### 3. Iniciar el Backend

```bash
python app.py
```

El servidor Flask se iniciará en `http://localhost:5000`

### 4. Abrir el Frontend

Simplemente abre el archivo `frontend/index.html` en tu navegador web, o usa un servidor local:

**Opción 1: Abrir directamente**

- Navega a la carpeta `frontend`
- Haz doble clic en `index.html`

**Opción 2: Usar servidor HTTP de Python**

```bash
cd frontend
python3 -m http.server 8000
```

Luego abre `http://localhost:8000` en tu navegador

## 📁 Estructura del Proyecto

```
lab1/
├── backend/
│   ├── app.py              # Aplicación Flask principal
│   ├── models.py           # Modelos de base de datos
│   ├── config.py           # Configuración
│   ├── requirements.txt    # Dependencias Python
│   └── todos.db           # Base de datos SQLite (se crea automáticamente)
│
├── frontend/
│   ├── index.html         # Página principal
│   ├── styles.css         # Estilos CSS
│   ├── app.js             # Lógica JavaScript
│   └── package.json       # Configuración del proyecto
│
├── plan.md                # Documentación del plan
└── README.md              # Este archivo
```

## 🔌 API Endpoints

| Método | Endpoint          | Descripción                  |
| ------ | ----------------- | ---------------------------- |
| GET    | `/api/todos`      | Obtener todas las tareas     |
| GET    | `/api/todos/<id>` | Obtener una tarea específica |
| POST   | `/api/todos`      | Crear una nueva tarea        |
| PUT    | `/api/todos/<id>` | Actualizar una tarea         |
| DELETE | `/api/todos/<id>` | Eliminar una tarea           |

### Ejemplo de Petición POST

```json
{
  "title": "Comprar leche",
  "description": "Ir al supermercado",
  "completed": false
}
```

### Ejemplo de Respuesta

```json
{
  "id": 1,
  "title": "Comprar leche",
  "description": "Ir al supermercado",
  "completed": false,
  "created_at": "2026-03-27T15:00:00"
}
```

## 💾 Base de Datos

La aplicación usa SQLite con el siguiente esquema:

**Tabla: todos**

- `id` (INTEGER, PRIMARY KEY)
- `title` (VARCHAR(200), NOT NULL)
- `description` (TEXT)
- `completed` (BOOLEAN, DEFAULT FALSE)
- `created_at` (DATETIME, DEFAULT CURRENT_TIMESTAMP)

## 🎨 Tecnologías Utilizadas

### Backend

- **Flask 3.0** - Framework web
- **Flask-CORS** - Manejo de CORS
- **Flask-SQLAlchemy** - ORM para base de datos
- **SQLite** - Base de datos

### Frontend

- **HTML5** - Estructura
- **CSS3** - Estilos (Flexbox, Grid, animaciones)
- **JavaScript ES6+** - Lógica (Fetch API, async/await)

## 🧪 Probar la Aplicación

1. Asegúrate de que el backend esté corriendo en `http://localhost:5000`
2. Abre el frontend en tu navegador
3. Prueba las siguientes funcionalidades:
   - ✅ Crear una nueva tarea
   - ✅ Marcar una tarea como completada
   - ✅ Editar una tarea existente
   - ✅ Eliminar una tarea
   - ✅ Filtrar tareas por estado

## 🐛 Solución de Problemas

### El backend no inicia

- Verifica que el entorno virtual esté activado
- Asegúrate de que todas las dependencias estén instaladas: `pip install -r requirements.txt`
- Verifica que el puerto 5000 no esté en uso

### Error de CORS

- Asegúrate de que Flask-CORS esté instalado
- Verifica que el backend esté corriendo antes de abrir el frontend

### La base de datos no se crea

- Verifica los permisos de escritura en la carpeta `backend/`
- La base de datos se crea automáticamente al iniciar la aplicación

## 📝 Notas de Desarrollo

- La base de datos SQLite se crea automáticamente al iniciar el backend
- Los datos persisten entre reinicios del servidor
- El frontend usa Fetch API para comunicarse con el backend
- CORS está habilitado para desarrollo local

## 🔒 Seguridad

**Nota:** Esta es una aplicación de desarrollo. Para producción, considera:

- Usar variables de entorno para configuración sensible
- Implementar autenticación y autorización
- Usar HTTPS
- Validar y sanitizar todas las entradas
- Configurar CORS apropiadamente

## 📄 Licencia

Este proyecto es de código abierto y está disponible bajo la licencia ISC.

## 👨‍💻 Autor

Desarrollado como proyecto de demostración de Flask + JavaScript.

---

¡Disfruta gestionando tus tareas! 🎉
