import React, { useEffect, useState } from 'react';
import img1 from './assets/ардор.jpg';
import img2 from './assets/ксас.jpg';
import img3 from './assets/мать.jpg';
import img4 from './assets/rtx5090jpg.jpg';
import './App.css';

function App() {
  // --- Состояния ---
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState("");

  // --- Проверка авторизации при загрузке ---
  useEffect(() => {
    fetch("http://127.0.0.1:5000/user", { credentials: "include" })
      .then((res) => res.json())
      .then((data) => {
        if (data.logged_in) setUser(data.username);
      });
  }, []);

  // --- Регистрация ---
  const register = async (e) => {
    e.preventDefault();
    const res = await fetch("http://127.0.0.1:5000/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    setMessage(data.message);
    if (data.status === "ok") {
      setUser(username);
      setShowAuth(false);
    }
  };

  // --- Вход ---
  const login = async (e) => {
    e.preventDefault();
    const res = await fetch("http://127.0.0.1:5000/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ username, password }),
    });
    const data = await res.json();
    setMessage(data.message);
    if (data.status === "ok") {
      setUser(username);
      setShowAuth(false);
    }
  };

  // --- Выход ---
  const logout = async () => {
    await fetch("http://127.0.0.1:5000/logout", {
      method: "POST",
      credentials: "include",
    });
    setUser(null);
    setMessage("Вы вышли из системы");
  };

  // --- Товары ---
  const products = [
    { id: 1, name: "KCAS 5000W", price: 120000, image: img2 },
    { id: 2, name: "ASUS RTX 5090", price: 500000, image: img4 },
    { id: 3, name: "Материнская плата Z", price: 2500000, image: img3 },
    { id: 4, name: "Наклейка Ardor", price: 200000, image: img1 },
  ];

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const addToCart = (product) => setCart([...cart, product]);

  const removeFromCart = (index) => {
    const updated = [...cart];
    updated.splice(index, 1);
    setCart(updated);
  };

  const total = cart.reduce((sum, item) => sum + item.price, 0);

  // --- Анимированный фон ---
  useEffect(() => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.style.position = 'fixed';
    canvas.style.top = 0;
    canvas.style.left = 0;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.zIndex = '-1';
    document.body.appendChild(canvas);

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = Array.from({ length: 100 }).map(() => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      vx: (Math.random() - 0.5) * 1.5,
      vy: (Math.random() - 0.5) * 1.5,
      radius: Math.random() * 2 + 1,
    }));

    const animate = () => {
      ctx.fillStyle = 'black';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = 'white';
        ctx.fill();
      });
      requestAnimationFrame(animate);
    };
    animate();

    return () => document.body.removeChild(canvas);
  }, []);

  // --- JSX ---
  return (
    <div className="container">
      {/* 🔝 Хедер */}
      <div className="header">
        <h1>Joker's shop</h1>
        <input
          type="text"
          placeholder="Поиск..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div style={{ display: "flex", gap: "10px" }}>
          {user ? (
            <>
              <span style={{ color: "white" }}>Привет, {user}!</span>
              <button onClick={logout}>🚪 Выйти</button>
            </>
          ) : (
            <button onClick={() => setShowAuth(true)}>🔑 Войти</button>
          )}
          <button onClick={() => setShowCart(true)}>🛒 Корзина ({cart.length})</button>
        </div>
      </div>

      {/* 🛍️ Список товаров */}
      <div className="product-list">
        {filtered.map((p) => (
          <div key={p.id} className="product-card">
            <img src={p.image} alt={p.name} />
            <h3>{p.name}</h3>
            <p>{p.price.toLocaleString()} ₽</p>
            <button onClick={() => addToCart(p)}>Добавить в корзину</button>
          </div>
        ))}
      </div>

      {/* 🧾 Корзина */}
      {showCart && (
        <div className="cart-overlay" onClick={() => setShowCart(false)}>
          <div className="cart" onClick={(e) => e.stopPropagation()}>
            <h2>Ваша корзина</h2>
            {cart.length === 0 ? (
              <p>Корзина пуста</p>
            ) : (
              <>
                <ul>
                  {cart.map((item, index) => (
                    <li key={index}>
                      <span>{item.name} — {item.price.toLocaleString()} ₽</span>
                      <button
                        className="remove-btn"
                        onClick={() => removeFromCart(index)}
                      >
                        Удалить
                      </button>
                    </li>
                  ))}
                </ul>
                <h3>Итого: {total.toLocaleString()} ₽</h3>
                <button className="checkout-btn">Оформить заказ</button>
              </>
            )}
          </div>
        </div>
      )}

      {/* 🔐 Авторизация */}
      {showAuth && (
        <div className="cart-overlay" onClick={() => setShowAuth(false)}>
          <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
            <h2>{isRegister ? "Регистрация" : "Вход"}</h2>
            <form onSubmit={isRegister ? register : login}>
              <input
                type="text"
                placeholder="Имя пользователя"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
              <input
                type="password"
                placeholder="Пароль"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button type="submit">
                {isRegister ? "Зарегистрироваться" : "Войти"}
              </button>
            </form>
            <p>
              {isRegister ? "Уже есть аккаунт?" : "Нет аккаунта?"}{" "}
              <span
                className="link"
                onClick={() => setIsRegister(!isRegister)}
              >
                {isRegister ? "Войти" : "Регистрация"}
              </span>
            </p>
            {message && <p style={{ color: "yellow" }}>{message}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
