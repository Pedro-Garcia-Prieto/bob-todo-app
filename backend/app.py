from flask import Flask, request, jsonify
from flask_cors import CORS
from config import Config
from models import db, Todo

app = Flask(__name__)
app.config.from_object(Config)

# Inicializar extensiones
db.init_app(app)
CORS(app)

# Crear las tablas de la base de datos
with app.app_context():
    db.create_all()

# ==================== RUTAS DE LA API ====================

@app.route('/api/todos', methods=['GET'])
def get_todos():
    """Obtener todas las tareas"""
    try:
        todos = Todo.query.order_by(Todo.created_at.desc()).all()
        return jsonify([todo.to_dict() for todo in todos]), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/todos/<int:todo_id>', methods=['GET'])
def get_todo(todo_id):
    """Obtener una tarea específica por ID"""
    try:
        todo = Todo.query.get_or_404(todo_id)
        return jsonify(todo.to_dict()), 200
    except Exception as e:
        return jsonify({'error': 'Tarea no encontrada'}), 404

@app.route('/api/todos', methods=['POST'])
def create_todo():
    """Crear una nueva tarea"""
    try:
        data = request.get_json(force=True, silent=True)
        
        # Validación
        if data is None:
            return jsonify({'error': 'Se requiere un cuerpo JSON válido'}), 400
        
        if not data.get('title'):
            return jsonify({'error': 'El título es obligatorio'}), 400
        
        # Crear nueva tarea
        new_todo = Todo(
            title=data['title'],
            description=data.get('description', ''),
            completed=data.get('completed', False)
        )
        
        db.session.add(new_todo)
        db.session.commit()
        
        return jsonify(new_todo.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@app.route('/api/todos/<int:todo_id>', methods=['PUT'])
def update_todo(todo_id):
    """Actualizar una tarea existente"""
    try:
        todo = Todo.query.get(todo_id)
        if todo is None:
            return jsonify({'error': 'Tarea no encontrada'}), 404
        
        data = request.get_json(force=True, silent=True)
        
        # Validación
        if data is None:
            return jsonify({'error': 'No se proporcionaron datos'}), 400
        
        # Actualizar campos
        if 'title' in data:
            todo.title = data['title']
        if 'description' in data:
            todo.description = data['description']
        if 'completed' in data:
            todo.completed = data['completed']
        
        db.session.commit()
        
        return jsonify(todo.to_dict()), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

@app.route('/api/todos/<int:todo_id>', methods=['DELETE'])
def delete_todo(todo_id):
    """Eliminar una tarea"""
    try:
        todo = Todo.query.get(todo_id)
        if todo is None:
            return jsonify({'error': 'Tarea no encontrada'}), 404
        
        db.session.delete(todo)
        db.session.commit()
        
        return jsonify({'message': 'Tarea eliminada correctamente'}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 500

# Ruta de prueba
@app.route('/')
def index():
    """Ruta de bienvenida"""
    return jsonify({
        'message': 'API de Tareas - Flask Backend',
        'endpoints': {
            'GET /api/todos': 'Obtener todas las tareas',
            'GET /api/todos/<id>': 'Obtener una tarea específica',
            'POST /api/todos': 'Crear una nueva tarea',
            'PUT /api/todos/<id>': 'Actualizar una tarea',
            'DELETE /api/todos/<id>': 'Eliminar una tarea'
        }
    }), 200

if __name__ == '__main__':
    app.run(debug=True, port=5000)

# Made with Bob
