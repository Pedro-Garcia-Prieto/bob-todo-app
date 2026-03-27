import pytest
import json
from app import app, db
from models import Todo

@pytest.fixture
def client():
    """Configurar el cliente de prueba con una base de datos en memoria"""
    app.config['TESTING'] = True
    app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///:memory:'
    
    with app.test_client() as client:
        with app.app_context():
            db.create_all()
        yield client
        with app.app_context():
            db.drop_all()

@pytest.fixture
def sample_todo():
    """Datos de ejemplo para una tarea"""
    return {
        'title': 'Tarea de prueba',
        'description': 'Esta es una descripción de prueba',
        'completed': False
    }

@pytest.fixture
def create_sample_todos(client):
    """Crear varias tareas de ejemplo en la base de datos"""
    todos = [
        {'title': 'Tarea 1', 'description': 'Descripción 1', 'completed': False},
        {'title': 'Tarea 2', 'description': 'Descripción 2', 'completed': True},
        {'title': 'Tarea 3', 'description': 'Descripción 3', 'completed': False},
    ]
    
    created_todos = []
    for todo_data in todos:
        response = client.post('/api/todos',
                              data=json.dumps(todo_data),
                              content_type='application/json')
        created_todos.append(response.get_json())
    
    return created_todos


class TestIndexRoute:
    """Pruebas para la ruta principal"""
    
    def test_index_route(self, client):
        """Probar que la ruta principal devuelve información de la API"""
        response = client.get('/')
        assert response.status_code == 200
        
        data = response.get_json()
        assert 'message' in data
        assert 'endpoints' in data
        assert data['message'] == 'API de Tareas - Flask Backend'


class TestGetTodos:
    """Pruebas para GET /api/todos"""
    
    def test_get_empty_todos(self, client):
        """Probar obtener tareas cuando la lista está vacía"""
        response = client.get('/api/todos')
        assert response.status_code == 200
        
        data = response.get_json()
        assert isinstance(data, list)
        assert len(data) == 0
    
    def test_get_todos_with_data(self, client, create_sample_todos):
        """Probar obtener todas las tareas cuando hay datos"""
        response = client.get('/api/todos')
        assert response.status_code == 200
        
        data = response.get_json()
        assert isinstance(data, list)
        assert len(data) == 3
        
        # Verificar que las tareas están ordenadas por fecha de creación (más reciente primero)
        assert data[0]['title'] == 'Tarea 3'
        assert data[1]['title'] == 'Tarea 2'
        assert data[2]['title'] == 'Tarea 1'
    
    def test_get_todos_structure(self, client, create_sample_todos):
        """Probar que las tareas tienen la estructura correcta"""
        response = client.get('/api/todos')
        data = response.get_json()
        
        todo = data[0]
        assert 'id' in todo
        assert 'title' in todo
        assert 'description' in todo
        assert 'completed' in todo
        assert 'created_at' in todo


class TestGetTodoById:
    """Pruebas para GET /api/todos/<id>"""
    
    def test_get_existing_todo(self, client, create_sample_todos):
        """Probar obtener una tarea existente por ID"""
        todo_id = create_sample_todos[0]['id']
        response = client.get(f'/api/todos/{todo_id}')
        assert response.status_code == 200
        
        data = response.get_json()
        assert data['id'] == todo_id
        assert data['title'] == 'Tarea 1'
    
    def test_get_nonexistent_todo(self, client):
        """Probar obtener una tarea que no existe"""
        response = client.get('/api/todos/9999')
        assert response.status_code == 404
        
        data = response.get_json()
        assert 'error' in data


class TestCreateTodo:
    """Pruebas para POST /api/todos"""
    
    def test_create_todo_success(self, client, sample_todo):
        """Probar crear una tarea exitosamente"""
        response = client.post('/api/todos',
                              data=json.dumps(sample_todo),
                              content_type='application/json')
        assert response.status_code == 201
        
        data = response.get_json()
        assert data['title'] == sample_todo['title']
        assert data['description'] == sample_todo['description']
        assert data['completed'] == sample_todo['completed']
        assert 'id' in data
        assert 'created_at' in data
    
    def test_create_todo_without_title(self, client):
        """Probar crear una tarea sin título (debe fallar)"""
        todo_data = {
            'description': 'Descripción sin título',
            'completed': False
        }
        response = client.post('/api/todos',
                              data=json.dumps(todo_data),
                              content_type='application/json')
        assert response.status_code == 400
        
        data = response.get_json()
        assert 'error' in data
        assert 'título' in data['error'].lower()
    
    def test_create_todo_with_empty_title(self, client):
        """Probar crear una tarea con título vacío (debe fallar)"""
        todo_data = {
            'title': '',
            'description': 'Descripción',
            'completed': False
        }
        response = client.post('/api/todos',
                              data=json.dumps(todo_data),
                              content_type='application/json')
        assert response.status_code == 400
    
    def test_create_todo_minimal(self, client):
        """Probar crear una tarea solo con título"""
        todo_data = {'title': 'Tarea mínima'}
        response = client.post('/api/todos',
                              data=json.dumps(todo_data),
                              content_type='application/json')
        assert response.status_code == 201
        
        data = response.get_json()
        assert data['title'] == 'Tarea mínima'
        assert data['description'] == ''
        assert data['completed'] == False
    
    def test_create_todo_with_completed_true(self, client):
        """Probar crear una tarea ya completada"""
        todo_data = {
            'title': 'Tarea completada',
            'completed': True
        }
        response = client.post('/api/todos',
                              data=json.dumps(todo_data),
                              content_type='application/json')
        assert response.status_code == 201
        
        data = response.get_json()
        assert data['completed'] == True
    
    def test_create_todo_without_json(self, client):
        """Probar crear una tarea sin enviar JSON"""
        response = client.post('/api/todos',
                              data='',
                              content_type='application/json')
        assert response.status_code == 400


class TestUpdateTodo:
    """Pruebas para PUT /api/todos/<id>"""
    
    def test_update_todo_title(self, client, create_sample_todos):
        """Probar actualizar el título de una tarea"""
        todo_id = create_sample_todos[0]['id']
        update_data = {'title': 'Título actualizado'}
        
        response = client.put(f'/api/todos/{todo_id}',
                             data=json.dumps(update_data),
                             content_type='application/json')
        assert response.status_code == 200
        
        data = response.get_json()
        assert data['title'] == 'Título actualizado'
        assert data['description'] == 'Descripción 1'  # No cambió
    
    def test_update_todo_description(self, client, create_sample_todos):
        """Probar actualizar la descripción de una tarea"""
        todo_id = create_sample_todos[0]['id']
        update_data = {'description': 'Nueva descripción'}
        
        response = client.put(f'/api/todos/{todo_id}',
                             data=json.dumps(update_data),
                             content_type='application/json')
        assert response.status_code == 200
        
        data = response.get_json()
        assert data['description'] == 'Nueva descripción'
        assert data['title'] == 'Tarea 1'  # No cambió
    
    def test_update_todo_completed(self, client, create_sample_todos):
        """Probar marcar una tarea como completada"""
        todo_id = create_sample_todos[0]['id']
        update_data = {'completed': True}
        
        response = client.put(f'/api/todos/{todo_id}',
                             data=json.dumps(update_data),
                             content_type='application/json')
        assert response.status_code == 200
        
        data = response.get_json()
        assert data['completed'] == True
    
    def test_update_todo_multiple_fields(self, client, create_sample_todos):
        """Probar actualizar múltiples campos a la vez"""
        todo_id = create_sample_todos[0]['id']
        update_data = {
            'title': 'Nuevo título',
            'description': 'Nueva descripción',
            'completed': True
        }
        
        response = client.put(f'/api/todos/{todo_id}',
                             data=json.dumps(update_data),
                             content_type='application/json')
        assert response.status_code == 200
        
        data = response.get_json()
        assert data['title'] == 'Nuevo título'
        assert data['description'] == 'Nueva descripción'
        assert data['completed'] == True
    
    def test_update_nonexistent_todo(self, client):
        """Probar actualizar una tarea que no existe"""
        update_data = {'title': 'Nuevo título'}
        response = client.put('/api/todos/9999',
                             data=json.dumps(update_data),
                             content_type='application/json')
        assert response.status_code == 404
    
    def test_update_todo_without_data(self, client, create_sample_todos):
        """Probar actualizar sin enviar datos"""
        todo_id = create_sample_todos[0]['id']
        response = client.put(f'/api/todos/{todo_id}',
                             data='',
                             content_type='application/json')
        assert response.status_code == 400
        
        data = response.get_json()
        assert 'error' in data


class TestDeleteTodo:
    """Pruebas para DELETE /api/todos/<id>"""
    
    def test_delete_existing_todo(self, client, create_sample_todos):
        """Probar eliminar una tarea existente"""
        todo_id = create_sample_todos[0]['id']
        
        response = client.delete(f'/api/todos/{todo_id}')
        assert response.status_code == 200
        
        data = response.get_json()
        assert 'message' in data
        
        # Verificar que la tarea fue eliminada
        get_response = client.get(f'/api/todos/{todo_id}')
        assert get_response.status_code == 404
    
    def test_delete_nonexistent_todo(self, client):
        """Probar eliminar una tarea que no existe"""
        response = client.delete('/api/todos/9999')
        assert response.status_code == 404
    
    def test_delete_all_todos(self, client, create_sample_todos):
        """Probar eliminar todas las tareas"""
        for todo in create_sample_todos:
            response = client.delete(f'/api/todos/{todo["id"]}')
            assert response.status_code == 200
        
        # Verificar que no quedan tareas
        response = client.get('/api/todos')
        data = response.get_json()
        assert len(data) == 0


class TestTodoModel:
    """Pruebas para el modelo Todo"""
    
    def test_todo_to_dict(self, client):
        """Probar el método to_dict del modelo"""
        with app.app_context():
            todo = Todo(
                title='Tarea de prueba',
                description='Descripción de prueba',
                completed=False
            )
            db.session.add(todo)
            db.session.commit()
            
            todo_dict = todo.to_dict()
            assert 'id' in todo_dict
            assert todo_dict['title'] == 'Tarea de prueba'
            assert todo_dict['description'] == 'Descripción de prueba'
            assert todo_dict['completed'] == False
            assert 'created_at' in todo_dict
    
    def test_todo_repr(self, client):
        """Probar la representación en string del modelo"""
        with app.app_context():
            todo = Todo(title='Tarea de prueba')
            db.session.add(todo)
            db.session.commit()
            
            repr_str = repr(todo)
            assert 'Todo' in repr_str
            assert 'Tarea de prueba' in repr_str


class TestEdgeCases:
    """Pruebas de casos extremos"""
    
    def test_create_todo_with_long_title(self, client):
        """Probar crear una tarea con título muy largo"""
        long_title = 'A' * 200  # Máximo permitido
        todo_data = {'title': long_title}
        
        response = client.post('/api/todos',
                              data=json.dumps(todo_data),
                              content_type='application/json')
        assert response.status_code == 201
        
        data = response.get_json()
        assert data['title'] == long_title
    
    def test_create_todo_with_special_characters(self, client):
        """Probar crear una tarea con caracteres especiales"""
        todo_data = {
            'title': 'Tarea con émojis 🎉 y símbolos @#$%',
            'description': 'Descripción con\nnuevas líneas\ty tabulaciones'
        }
        
        response = client.post('/api/todos',
                              data=json.dumps(todo_data),
                              content_type='application/json')
        assert response.status_code == 201
        
        data = response.get_json()
        assert '🎉' in data['title']
        assert '\n' in data['description']
    
    def test_update_completed_toggle(self, client, create_sample_todos):
        """Probar alternar el estado completado múltiples veces"""
        todo_id = create_sample_todos[0]['id']
        
        # Marcar como completada
        response = client.put(f'/api/todos/{todo_id}',
                             data=json.dumps({'completed': True}),
                             content_type='application/json')
        assert response.get_json()['completed'] == True
        
        # Marcar como no completada
        response = client.put(f'/api/todos/{todo_id}',
                             data=json.dumps({'completed': False}),
                             content_type='application/json')
        assert response.get_json()['completed'] == False
        
        # Marcar como completada nuevamente
        response = client.put(f'/api/todos/{todo_id}',
                             data=json.dumps({'completed': True}),
                             content_type='application/json')
        assert response.get_json()['completed'] == True


class TestCORS:
    """Pruebas para verificar que CORS está configurado"""
    
    def test_cors_headers_present(self, client):
        """Probar que los headers CORS están presentes"""
        response = client.get('/api/todos')
        assert 'Access-Control-Allow-Origin' in response.headers


if __name__ == '__main__':
    pytest.main([__file__, '-v', '--cov=app', '--cov=models', '--cov-report=term-missing'])

# Made with Bob


class TestErrorHandling:
    """Pruebas para el manejo de errores"""
    
    def test_create_todo_database_error(self, client, monkeypatch):
        """Probar manejo de error de base de datos al crear"""
        from app import db
        
        def mock_commit():
            raise Exception("Error de base de datos simulado")
        
        monkeypatch.setattr(db.session, 'commit', mock_commit)
        
        todo_data = {'title': 'Tarea de prueba'}
        response = client.post('/api/todos',
                              data=json.dumps(todo_data),
                              content_type='application/json')
        
        # Debería devolver error 500
        assert response.status_code == 500
        data = response.get_json()
        assert 'error' in data
    
    def test_update_todo_database_error(self, client, create_sample_todos, monkeypatch):
        """Probar manejo de error de base de datos al actualizar"""
        from app import db
        
        def mock_commit():
            raise Exception("Error de base de datos simulado")
        
        monkeypatch.setattr(db.session, 'commit', mock_commit)
        
        todo_id = create_sample_todos[0]['id']
        update_data = {'title': 'Título actualizado'}
        
        response = client.put(f'/api/todos/{todo_id}',
                             data=json.dumps(update_data),
                             content_type='application/json')
        
        # Debería devolver error 500
        assert response.status_code == 500
        data = response.get_json()
        assert 'error' in data
    
    def test_delete_todo_database_error(self, client, create_sample_todos, monkeypatch):
        """Probar manejo de error de base de datos al eliminar"""
        from app import db
        
        def mock_commit():
            raise Exception("Error de base de datos simulado")
        
        monkeypatch.setattr(db.session, 'commit', mock_commit)
        
        todo_id = create_sample_todos[0]['id']
        response = client.delete(f'/api/todos/{todo_id}')
        
        # Debería devolver error 500
        assert response.status_code == 500
        data = response.get_json()
        assert 'error' in data


class TestConfigModule:
    """Pruebas para el módulo de configuración"""
    
    def test_config_values(self):
        """Probar que la configuración tiene los valores correctos"""
        from config import Config
        
        assert Config.SQLALCHEMY_TRACK_MODIFICATIONS == False
        assert Config.DEBUG == True
        assert 'todos.db' in Config.SQLALCHEMY_DATABASE_URI
        assert Config.SECRET_KEY is not None
