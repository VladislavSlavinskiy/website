from flask import Flask, request, jsonify, session
from flask_cors import CORS
import sqlite3
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__)
app.secret_key = 'super_secret_key'
CORS(app, supports_credentials=True)
    
# === Создание базы при первом запуске ===
def init_db():
    conn = sqlite3.connect('users.db')
    cur = conn.cursor()
    cur.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL
        )
    ''')
    conn.commit()
    conn.close()

init_db()

# === Регистрация ===
@app.route('/register', methods=['POST'])
def register():
    data = request.json
    username = data.get('username')
    password = data.get('password')

    if not username or not password:
        return jsonify({'status': 'error', 'message': 'Введите логин и пароль'}), 400

    hashed_pw = generate_password_hash(password)

    try:
        conn = sqlite3.connect('users.db')
        cur = conn.cursor()
        cur.execute('INSERT INTO users (username, password) VALUES (?, ?)', (username, hashed_pw))
        conn.commit()
        conn.close()
        return jsonify({'status': 'ok', 'message': 'Регистрация успешна'})
    except sqlite3.IntegrityError:
        return jsonify({'status': 'error', 'message': 'Такой логин уже существует'}), 409

# === Вход ===
@app.route('/login', methods=['POST'])
def login():
    data = request.json
    username = data.get('username')
    password = data.get('password')

    conn = sqlite3.connect('users.db')
    cur = conn.cursor()
    cur.execute('SELECT * FROM users WHERE username = ?', (username,))
    user = cur.fetchone()
    conn.close()

    if user and check_password_hash(user[2], password):
        session['user'] = username
        return jsonify({'status': 'ok', 'message': f'Добро пожаловать, {username}!'})
    else:
        return jsonify({'status': 'error', 'message': 'Неверный логин или пароль'}), 401

# === Проверка авторизации ===
@app.route('/user', methods=['GET'])
def user():
    if 'user' in session:
        return jsonify({'logged_in': True, 'username': session['user']})
    return jsonify({'logged_in': False})

# === Выход ===
@app.route('/logout', methods=['POST'])
def logout():
    session.pop('user', None)
    return jsonify({'status': 'ok', 'message': 'Вы вышли из системы'})

if __name__ == '__main__':
    app.run(debug=True)
