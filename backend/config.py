import os

class Config:
    """Configuración de la aplicación Flask"""
    
    # Directorio base del proyecto
    BASE_DIR = os.path.abspath(os.path.dirname(__file__))
    
    # Configuración de la base de datos SQLite
    SQLALCHEMY_DATABASE_URI = f'sqlite:///{os.path.join(BASE_DIR, "todos.db")}'
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # Configuración de Flask
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'dev-secret-key-change-in-production'
    DEBUG = True

# Made with Bob
