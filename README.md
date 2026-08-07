# 🍐 Pera — Tienda oficial del ecosistema de la pera

Tienda web inspirada en apple.com, pero con una **pera**. Incluye catálogo de productos
(PearBook, PearPhone, PearPods, PearWatch, PearPad, PearTV y PearVision), página de
detalle con selector de color y un carrito de compras persistente.

## 📁 Estructura del proyecto

```
tienda-pear/
├── api/                     # Funciones serverless para Vercel
│   └── products/
│       ├── products.js      # GET /api/products
│       └── products/[id].js # GET /api/products/:id
├── backend/                 # API y servidor local (Node.js + Express)
│   ├── data/
│   │   └── products.json    # Catálogo de productos (fuente de datos)
│   ├── routes/
│   │   └── products.js      # Rutas de la API /api/products
│   ├── server.js            # Servidor principal
│   └── package.json
├── frontend/                # Sitio web estático (HTML, CSS, JS puro)
│   ├── index.html           # ★ Ábrelo directamente en el navegador
│   ├── assets/              # Logos e iconos (SVG)
│   ├── css/
│   │   └── styles.css       # Estilos estilo Apple
│   └── js/
│       ├── app.js           # SPA: enrutado, vistas y carrito
│       └── data/
│           └── products.js  # Copia local de datos (modo offline)
└── vercel.json              # Configuración de despliegue en Vercel
```

## 🚀 Cómo usarlo

### Opción A — Sin instalar nada (recomendado)

Abre el archivo **`frontend/index.html`** con doble clic (o arrástralo a tu navegador).
La página funciona completa: catálogo, detalle, carrito y navegación con `#`.

### Opción B — Con el backend (API real)

```bash
cd backend
npm install
npm start
```

Abre **http://localhost:4000**. El frontend detecta el servidor y carga los productos
desde la API `GET /api/products` en lugar de la copia local.

## 🔌 API

| Método | Ruta                | Descripción              |
| ------ | ------------------- | ------------------------ |
| GET    | `/api/products`     | Lista todos los productos |
| GET    | `/api/products/:id` | Devuelve un producto     |

Ejemplo: `curl http://localhost:4000/api/products/pearphone-17`

## 🧭 Navegación

- `#/` — Inicio
- `#/store` — Todos los productos
- `#/store/:categoria` — Filtro por categoría (`mac`, `phone`, `audio`, `watch`, `tablet`, `tv`, `spatial`)
- `#/product/:id` — Detalle de un producto
- `#/product/:id?model=promax` — Detalle abierto en el modelo indicado
- `#/compare/:id` — Comparación de los 3 modelos (Normal · Pro · Pro Max)
- `#/cart` — Carrito

> Los **PearPhone** (15, 16 y 17) se configuran en el detalle: modelo (Normal, Pro,
> Pro Max), almacenamiento (256GB a 2TB), color y vista del dorso del teléfono.
> El carrito se guarda en `localStorage`, así que sobrevive al recargar la página.

## 🌐 Despliegue

### GitHub

```bash
git init
git add .
git commit -m "Tienda Pera"
git branch -M main
git remote add origin https://github.com/yeinerquintero19/Tienda-Pear.git
git push -u origin main
```

### Vercel

El repositorio ya incluye `vercel.json`, así que al importarlo en
[vercel.com/new](https://vercel.com/new) con la cuenta de GitHub se despliega solo:

- El sitio estático vive en `frontend/` (raíz `/`).
- La API `GET /api/products` y `GET /api/products/:id` corre como funciones
  serverless en la carpeta `api/` (lee los datos de `backend/data/products.json`).

También puedes desplegar con la CLI:

```bash
npm i -g vercel   # o usa npx vercel
vercel
```

