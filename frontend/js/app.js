(function () {
  'use strict'

  /* ===================================================================
   * Estado global
   * =================================================================== */
  const CART_KEY = 'pera-cart'

  const state = {
    products: Array.isArray(window.PEAR_PRODUCTS) ? window.PEAR_PRODUCTS : [],
    cart: loadCart(),
    colors: {}, // color seleccionado por producto normal (id -> hex)
    detail: null, // selecciones del teléfono en detalle {id, model, storage, color, view}
  }

  const CATEGORIES = [
    { to: '#/store', label: 'Tienda' },
    { to: '#/store/mac', label: 'Mac' },
    { to: '#/store/phone', label: 'PearPhone' },
    { to: '#/store/audio', label: 'PearPods' },
    { to: '#/store/watch', label: 'PearWatch' },
    { to: '#/store/tablet', label: 'PearPad' },
    { to: '#/store/tv', label: 'PearTV' },
  ]

  const BANNERS = {
    mac: { title: 'Mac', subtitle: 'Potencia bruta con sabor a pera.' },
    phone: { title: 'PearPhone', subtitle: 'Del 15 al 17. Normal, Pro y Pro Max.' },
    audio: { title: 'PearPods', subtitle: 'Cancela el ruido, deja entrar el jugo.' },
    watch: { title: 'PearWatch', subtitle: 'Tu salud, tan dulce como tú.' },
    tablet: { title: 'PearPad', subtitle: 'Tu próxima computadora es una pera.' },
    tv: { title: 'PearTV', subtitle: 'El centro del entretenimiento.' },
    spatial: { title: 'PearVision', subtitle: 'Bienvenido al espacial.' },
  }

  const FEATURED_IDS = ['pearbook-pro', 'pearphone-17', 'pear-vision']

  /* ===================================================================
   * Utilidades
   * =================================================================== */
  const $ = (sel, el) => (el || document).querySelector(sel)
  const $$ = (sel, el) => Array.from((el || document).querySelectorAll(sel))

  const money = (n) =>
    n.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    })

  const findProduct = (id) => state.products.find((p) => p.id === id)

  /* ===================================================================
   * Carrito (persistente en localStorage)
   * =================================================================== */
  function loadCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || []
    } catch (e) {
      return []
    }
  }

  function saveCart() {
    localStorage.setItem(CART_KEY, JSON.stringify(state.cart))
  }

  const cartCount = () => state.cart.reduce((acc, i) => acc + i.qty, 0)
  const cartTotal = () => state.cart.reduce((acc, i) => acc + i.qty * i.price, 0)

  function addToCart(item) {
    const match = state.cart.find(
      (i) =>
        i.id === item.id &&
        i.model === item.model &&
        i.storage === item.storage &&
        i.color === item.color
    )
    if (match) {
      match.qty += 1
    } else {
      state.cart.push({ ...item, qty: 1 })
    }
    saveCart()
    renderNavbar()
  }

  function incItem(id) {
    const item = state.cart.find((i) => i.id === id)
    if (item) item.qty += 1
    saveCart()
    renderNavbar()
    renderView()
  }

  function decItem(id) {
    const item = state.cart.find((i) => i.id === id)
    if (item) {
      item.qty -= 1
      if (item.qty <= 0) state.cart = state.cart.filter((i) => i.id !== id)
    }
    saveCart()
    renderNavbar()
    renderView()
  }

  function removeItem(id) {
    state.cart = state.cart.filter((i) => i.id !== id)
    saveCart()
    renderNavbar()
    renderView()
  }

  function clearCart() {
    state.cart = []
    saveCart()
    renderNavbar()
    renderView()
  }

  /* ===================================================================
   * Teléfonos: estado del detalle y construcción del ítem
   * =================================================================== */
  function detailState(p, presetModel) {
    if (!state.detail || state.detail.id !== p.id) {
      const model = presetModel && p.models[presetModel] ? presetModel : 'normal'
      state.detail = {
        id: p.id,
        model,
        storage: p.storage[0].label,
        color: p.models[model].colors[0],
        view: 'back',
      }
    }
    return state.detail
  }

  function phoneModel(p) {
    const d = detailState(p)
    return p.models[d.model]
  }

  function phonePrice(p) {
    const d = detailState(p)
    const storage = p.storage.find((s) => s.label === d.storage)
    return p.models[d.model].basePrice + storage.extra
  }

  function buildCartItem(p, opts) {
    if (p.models) {
      const d = detailState(p)
      const key = (opts && opts.model) || d.model
      const model = p.models[key]
      const storageLabel = (opts && opts.storage) || d.storage
      const storage = p.storage.find((s) => s.label === storageLabel)
      const color = (opts && opts.color) || d.color
      return {
        id: p.id,
        name: `${p.name} ${model.label}`,
        model: model.label,
        storage: storage.label,
        color,
        emoji: p.emoji,
        category: p.category,
        price: model.basePrice + storage.extra,
      }
    }
    return { ...p }
  }

  /* ===================================================================
   * SVG: dorso del teléfono
   * =================================================================== */
  function pearMark(cx, cy, s) {
    return `
      <g transform="translate(${cx}, ${cy}) scale(${s})">
        <path d="M32 6c-2 0-3 2-3 4 0 6-8 10-12 14-5 5-8 12-8 19C9 51 18 60 32 60s23-9 23-17c0-7-3-14-8-19C43 20 35 16 35 10c0-2-1-4-3-4z" fill="#7cb342"/>
        <path d="M32 6c-2 0-3 2-3 4 0 6-8 10-12 14-5 5-8 12-8 19 0 2 0 3 1 5 10-14 22-28 22-38 0-2-1-4-3-4z" fill="#9ccc65"/>
        <path d="M32 0c3 0 4 2 4 4 0 3-3 4-4 4s-4-1-4-4c0-2 1-4 4-4z" fill="#5e35b1"/>
      </g>`
  }

  function lens(cx, cy, r) {
    return `
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="#1c1c1e" stroke="rgba(0,0,0,0.35)"/>
      <circle cx="${cx}" cy="${cy}" r="${r - 4}" fill="#2e2e33"/>
      <circle cx="${cx - 5}" cy="${cy - 6}" r="${(r - 4) * 0.35}" fill="#5a5a63" opacity="0.9"/>
      <circle cx="${cx}" cy="${cy}" r="${r - 4}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="2"/>`
  }

  function periscopeLens(cx, cy, w, h) {
    return `
      <rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="14" fill="#1c1c1e" stroke="rgba(0,0,0,0.35)"/>
      <rect x="${cx - w / 2 + 4}" y="${cy - h / 2 + 4}" width="${w - 8}" height="${h - 8}" rx="11" fill="#2e2e33"/>
      <rect x="${cx - w / 2 + 9}" y="${cy - h / 2 + 9}" width="${w - 18}" height="${h - 18}" rx="7" fill="#3d3d44"/>`
  }

  function flash(cx, cy) {
    return `<circle cx="${cx}" cy="${cy}" r="8" fill="#f7f3e8" stroke="rgba(0,0,0,0.18)"/>`
  }

  function phoneBackSvg(color, cameras, periscope) {
    let module = ''
    let cams = ''

    if (cameras === 2) {
      module = `<rect x="80" y="112" width="140" height="88" rx="30" fill="${color}" stroke="rgba(0,0,0,0.14)"/>`
      cams = lens(125, 156, 27) + lens(175, 156, 27) + flash(150, 188)
    } else if (periscope) {
      module = `<rect x="65" y="98" width="170" height="126" rx="36" fill="${color}" stroke="rgba(0,0,0,0.14)"/>`
      cams = lens(112, 144, 24) + lens(188, 144, 24) + periscopeLens(150, 196, 66, 34) + flash(184, 196)
    } else {
      module = `<rect x="72" y="100" width="156" height="124" rx="34" fill="${color}" stroke="rgba(0,0,0,0.14)"/>`
      cams = lens(112, 146, 24) + lens(188, 146, 24) + lens(150, 192, 24) + flash(192, 196)
    }

    return `
      <svg class="phone-svg" viewBox="0 0 300 600" role="img" aria-label="Dorso del teléfono">
        <defs>
          <linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#ffffff" stop-opacity="0.14"/>
            <stop offset="0.35" stop-color="#ffffff" stop-opacity="0"/>
            <stop offset="1" stop-color="#000000" stop-opacity="0.10"/>
          </linearGradient>
        </defs>
        <rect x="45" y="55" width="210" height="490" rx="44" fill="${color}" stroke="rgba(0,0,0,0.1)"/>
        <rect x="45" y="55" width="210" height="490" rx="44" fill="url(#sheen)"/>
        ${module}
        ${cams}
        ${pearMark(122.8, 312.8, 0.85)}
      </svg>`
  }

  /* ===================================================================
   * Toast
   * =================================================================== */
  let toastTimer = null

  function showToast(message) {
    const toast = $('#toast')
    toast.textContent = message
    toast.classList.add('show')
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => toast.classList.remove('show'), 1800)
  }

  /* ===================================================================
   * Plantillas
   * =================================================================== */
  function colorDots(colors, selected, size, id) {
    const interactive = id ? `data-action="color" data-id="${id}"` : ''
    return colors
      .map(
        (c) =>
          `<span class="color-dot ${c === selected ? 'selected' : ''}" style="width:${size}px;height:${size}px;background:${c}" ${interactive} data-color="${c}" role="button" tabindex="0"></span>`
      )
      .join('')
  }

  function segControl(items, selectedValue, action, id, label) {
    return `
      <div class="field">
        <p class="field-label">${label}</p>
        <div class="seg">
          ${items
            .map(
              (it) =>
                `<button type="button" class="${it.value === selectedValue ? 'active' : ''}" data-action="${action}" data-id="${id}" data-value="${it.value}">${it.label}</button>`
            )
            .join('')}
        </div>
      </div>`
  }

  function productCard(p) {
    const selected = state.colors[p.id] || (p.models ? p.models.normal.colors[0] : p.colors[0])
    const price = p.models ? `Desde ${money(p.models.normal.basePrice)}` : money(p.price)

    return `
      <div class="card">
        <a href="#/product/${p.id}" class="card-media" aria-label="${p.name}">
          <span class="emoji" role="img" aria-hidden="true">${p.emoji}</span>
        </a>
        <div class="card-body">
          <p class="card-category">${p.category}</p>
          <h3><a href="#/product/${p.id}">${p.name}</a></h3>
          <p class="card-tagline">${p.tagline}</p>
          <p class="card-price">${price}</p>
          <div class="card-colors">${colorDots(p.models ? p.models.normal.colors : p.colors, selected, 20)}</div>
          <button type="button" class="btn btn-primary btn-block" data-action="add" data-id="${p.id}">Añadir</button>
        </div>
      </div>`
  }

  function grid(products) {
    return `<div class="grid grid-3">${products.map(productCard).join('')}</div>`
  }

  function emptyState(title, text) {
    return `
      <section class="cart empty">
        <h1>${title}</h1>
        <p>${text}</p>
        <a href="#/store" class="btn btn-primary">Ir a la tienda</a>
      </section>`
  }

  /* ===================================================================
   * Vistas
   * =================================================================== */
  function viewHome() {
    const featured = FEATURED_IDS.map(findProduct).filter(Boolean)
    const rest = state.products
      .filter((p) => !FEATURED_IDS.includes(p.id))
      .slice(0, 6)

    const hero = `
      <section class="hero">
        <span class="hero-pill"><img src="assets/pear-logo.svg" alt="" />Nuevo</span>
        <h1>Pera</h1>
        <p class="hero-sub">Todo el ecosistema de la pera. Con la misma dulzura, sin la manzana.</p>
        <div class="hero-cta">
          <a href="#/store" class="btn btn-primary">Comprar</a>
          <a href="#/store/phone" class="btn btn-link">Ver PearPhone 15 · 16 · 17 ›</a>
        </div>
      </section>`

    const cats = Object.entries(BANNERS)
      .map(
        ([slug, b]) => `
          <a class="category-tile" href="#/store/${slug}">
            <span class="emoji" role="img" aria-hidden="true">${catEmoji(slug)}</span>
            <span>${b.title}</span>
          </a>`
      )
      .join('')

    return `
      ${hero}
      <section class="featured">
        <h2>Novedades</h2>
        ${grid(featured)}
      </section>
      <section class="categories">
        <h2>Explora por categoría</h2>
        <div class="category-grid">${cats}</div>
      </section>
      <section class="featured">
        <h2>Lo más vendido</h2>
        ${grid(rest)}
      </section>`
  }

  function catEmoji(slug) {
    return (
      {
        mac: '💻',
        phone: '📱',
        audio: '🎧',
        watch: '⌚',
        tablet: '📲',
        tv: '📺',
        spatial: '🥽',
      }[slug] || '🍐'
    )
  }

  function viewCatalog(category) {
    const banner = category ? BANNERS[category] : null
    if (category && !banner) return viewNotFound()

    const list = category
      ? state.products.filter((p) => p.categorySlug === category)
      : state.products

    return `
      ${banner ? `<section class="banner"><h1>${banner.title}</h1><p>${banner.subtitle}</p></section>` : ''}
      <section class="catalog">
        <h1>${category ? '' : 'Todos los productos'}</h1>
        ${grid(list)}
      </section>`
  }

  function standardDetail(p) {
    const selected = state.colors[p.id] || p.colors[0]
    const related = state.products
      .filter((x) => x.categorySlug === p.categorySlug && x.id !== p.id)
      .slice(0, 3)

    return `
      <section class="detail">
        <a href="#/store" class="back">‹ Tienda</a>
        <div class="detail-grid">
          <div class="detail-media" id="detail-media" style="background:${selected}">
            <span class="emoji" role="img" aria-hidden="true">${p.emoji}</span>
          </div>
          <div class="detail-info">
            <p class="card-category">${p.category}</p>
            <h1>${p.name}</h1>
            <p class="detail-tagline">${p.tagline}</p>
            <p class="detail-price">${money(p.price)}</p>
            <div class="detail-colors">
              <p class="field-label">Color</p>
              <div>${colorDots(p.colors, selected, 28, p.id)}</div>
            </div>
            <button type="button" class="btn btn-primary" data-action="add" data-id="${p.id}">
              Añadir al carrito — ${money(p.price)}
            </button>
            <ul class="specs">
              ${p.specs.map((s) => `<li>${s}</li>`).join('')}
            </ul>
          </div>
        </div>
        ${
          related.length
            ? `<section class="featured"><h2>También te puede gustar</h2>${grid(related)}</section>`
            : ''
        }
      </section>`
  }

  function phoneDetail(p) {
    const d = detailState(p)
    const model = p.models[d.model]
    const price = phonePrice(p)
    const storageOptions = p.storage.map((s) => ({ value: s.label, label: s.label }))
    const modelOptions = Object.entries(p.models).map(([key, m]) => ({
      value: key,
      label: m.label,
    }))
    const viewOptions = [
      { value: 'back', label: 'Atrás' },
      { value: 'front', label: 'Frente' },
    ]
    const related = state.products
      .filter((x) => x.categorySlug === p.categorySlug && x.id !== p.id)
      .slice(0, 3)

    const media =
      d.view === 'front'
        ? `<span class="emoji" role="img" aria-hidden="true">${p.emoji}</span>`
        : phoneBackSvg(d.color, model.cameras, model.periscope)

    const specs = [...p.specs, model.cameraName, `Almacenamiento de ${d.storage}`]

    return `
      <section class="detail">
        <a href="#/store/phone" class="back">‹ PearPhone</a>
        <div class="detail-grid">
          <div class="detail-media phone-media">
            ${media}
          </div>
          <div class="detail-info">
            <p class="card-category">${p.category}</p>
            <h1>${p.name} ${model.label}</h1>
            <p class="detail-tagline">${model.tagline}</p>
            <p class="detail-price">${money(price)}</p>

            ${segControl(modelOptions, d.model, 'model', p.id, 'Modelo')}
            ${segControl(storageOptions, d.storage, 'storage', p.id, 'Almacenamiento')}

            <div class="detail-colors">
              <p class="field-label">Color</p>
              <div>${colorDots(model.colors, d.color, 28, p.id)}</div>
            </div>

            ${segControl(viewOptions, d.view, 'view', p.id, 'Vista')}

            <button type="button" class="btn btn-primary" data-action="add" data-id="${p.id}">
              Añadir al carrito — ${money(price)}
            </button>
            <a href="#/compare/${p.id}" class="btn btn-link">Comparar modelos ›</a>

            <ul class="specs">
              ${specs.map((s) => `<li>${s}</li>`).join('')}
            </ul>
          </div>
        </div>
        ${
          related.length
            ? `<section class="featured"><h2>También te puede gustar</h2>${grid(related)}</section>`
            : ''
        }
      </section>`
  }

  /* ===================================================================
   * Comparación de modelos (Normal · Pro · Pro Max)
   * =================================================================== */
  function compareState(p, key) {
    if (!state.compare || state.compare.id !== p.id) {
      state.compare = { id: p.id, cols: {} }
      Object.keys(p.models).forEach((k) => {
        state.compare.cols[k] = {
          color: p.models[k].colors[0],
          storage: p.storage[0].label,
        }
      })
    }
    return state.compare.cols[key]
  }

  function compareColorDots(colors, selected, model) {
    return colors
      .map(
        (c) =>
          `<span class="color-dot ${c === selected ? 'selected' : ''}" style="width:28px;height:28px;background:${c}" data-action="compare-color" data-model="${model}" data-color="${c}" role="button" tabindex="0"></span>`
      )
      .join('')
  }

  function compareStorageSeg(p, model, selected) {
    return `<div class="seg">${p.storage
      .map(
        (s) =>
          `<button type="button" class="${s.label === selected ? 'active' : ''}" data-action="compare-storage" data-model="${model}" data-value="${s.label}">${s.label}</button>`
      )
      .join('')}</div>`
  }

  function compareColumn(p, key, m) {
    const sel = compareState(p, key)
    const storage = p.storage.find((s) => s.label === sel.storage)
    const price = m.basePrice + storage.extra

    return `
      <div class="compare-col">
        <h3>${m.label}</h3>
        <div class="compare-media" style="background:${sel.color}">
          ${phoneBackSvg(sel.color, m.cameras, m.periscope)}
        </div>
        <p class="compare-tagline">${m.tagline}</p>
        <p class="compare-price">${money(price)}</p>
        <div class="detail-colors">
          <p class="field-label">Color</p>
          <div>${compareColorDots(m.colors, sel.color, key)}</div>
        </div>
        <div class="field">
          <p class="field-label">Almacenamiento</p>
          ${compareStorageSeg(p, key, sel.storage)}
        </div>
        <p class="compare-camera">${m.cameraName}</p>
        <button type="button" class="btn btn-primary btn-block" data-action="add" data-id="${p.id}" data-model="${key}" data-storage="${sel.storage}" data-color="${sel.color}">
          Añadir al carrito
        </button>
        <a href="#/product/${p.id}?model=${key}" class="btn btn-link btn-block">Configurar ›</a>
      </div>`
  }

  function viewCompare(p) {
    if (!p || !p.models) return viewNotFound()

    const cols = Object.entries(p.models)
      .map(([key, m]) => compareColumn(p, key, m))
      .join('')

    const models = Object.values(p.models)
    const specRows = [
      { label: 'Precio desde', vals: models.map((m) => money(m.basePrice)) },
      { label: 'Cámara', vals: models.map((m) => m.cameraName) },
      { label: 'Lente periscopio', vals: models.map((m) => (m.periscope ? 'Sí' : 'No')) },
      { label: 'Opciones de color', vals: models.map((m) => String(m.colors.length)) },
    ]
    const table = `
      <table class="compare-table">
        <thead>
          <tr><th></th>${models.map((m) => `<th>${m.label}</th>`).join('')}</tr>
        </thead>
        <tbody>
          ${specRows
            .map(
              (row) => `<tr><th>${row.label}</th>${row.vals.map((v) => `<td>${v}</td>`).join('')}</tr>`
            )
            .join('')}
        </tbody>
      </table>`

    return `
      <section class="compare">
        <a href="#/product/${p.id}" class="back">‹ ${p.name}</a>
        <h1>Comparar ${p.name}</h1>
        <p class="compare-sub">Normal, Pro y Pro Max lado a lado. Elige el tuyo.</p>
        <div class="compare-grid">${cols}</div>
        <div class="compare-table-wrap">
          <h2>Diferencias clave</h2>
          ${table}
        </div>
      </section>`
  }

  function viewDetail(id, model) {
    const p = findProduct(id)
    if (!p) return viewNotFound()
    if (p.models) {
      if (model && p.models[model]) {
        const d = detailState(p)
        d.model = model
        d.color = p.models[model].colors[0]
      }
      return phoneDetail(p)
    }
    return standardDetail(p)
  }

  function viewCart() {
    if (state.cart.length === 0) {
      return emptyState(
        'Tu carrito está vacío',
        'Se te está haciendo agua la boca solo de imaginar el jugo.'
      )
    }

    const rows = state.cart
      .map(
        (i) => `
        <li class="cart-item">
          <div class="cart-media"><span class="emoji" role="img" aria-hidden="true">${i.emoji}</span></div>
          <div class="cart-info">
            <h3>${i.name}${i.color ? `<span class="cart-color" style="background:${i.color}"></span>` : ''}</h3>
            <p class="cart-variant">${[i.model, i.storage].filter(Boolean).join(' · ')}</p>
            <p>${money(i.price)}</p>
            <div class="qty">
              <button type="button" data-action="dec" data-id="${i.id}" aria-label="Quitar">−</button>
              <span>${i.qty}</span>
              <button type="button" data-action="inc" data-id="${i.id}" aria-label="Añadir">+</button>
            </div>
          </div>
          <div class="cart-total-item">
            <p>${money(i.price * i.qty)}</p>
            <button type="button" class="link-btn" data-action="remove" data-id="${i.id}">Eliminar</button>
          </div>
        </li>`
      )
      .join('')

    return `
      <section class="cart">
        <h1>Tu carrito</h1>
        <div class="cart-grid">
          <ul class="cart-list">${rows}</ul>
          <aside class="cart-summary">
            <h2>Resumen</h2>
            <div class="summary-row"><span>Productos (${cartCount()})</span><span>${money(cartTotal())}</span></div>
            <div class="summary-row"><span>Envío</span><span>Gratis</span></div>
            <hr />
            <div class="summary-row total"><span>Total</span><span>${money(cartTotal())}</span></div>
            <button type="button" class="btn btn-primary btn-block" data-action="checkout">Pagar</button>
            <button type="button" class="link-btn" data-action="clear">Vaciar carrito</button>
          </aside>
        </div>
      </section>`
  }

  function viewNotFound() {
    return emptyState('Fruta no encontrada', 'Esta pera se fue del árbol.')
  }

  /* ===================================================================
   * Enrutado (hash)
   * =================================================================== */
  function parseHash() {
    const raw = (location.hash || '#/').replace(/^#/, '')
    const [path, qs] = raw.split('?')
    const parts = path.split('/').filter(Boolean)
    const query = qs ? new URLSearchParams(qs) : null

    if (path === '/' || parts.length === 0) return { name: 'home' }
    if (parts[0] === 'store') {
      return parts[1] ? { name: 'catalog', category: parts[1] } : { name: 'catalog' }
    }
    if (parts[0] === 'product' && parts[1]) {
      return { name: 'detail', id: parts[1], model: query ? query.get('model') : null }
    }
    if (parts[0] === 'compare' && parts[1]) return { name: 'compare', id: parts[1] }
    if (parts[0] === 'cart') return { name: 'cart' }
    return { name: 'notfound' }
  }

  function viewFor(route) {
    switch (route.name) {
      case 'home':
        return viewHome()
      case 'catalog':
        return viewCatalog(route.category)
      case 'detail':
        return viewDetail(route.id, route.model)
      case 'compare':
        return viewCompare(findProduct(route.id))
      case 'cart':
        return viewCart()
      default:
        return viewNotFound()
    }
  }

  function renderView(keepScroll) {
    const y = keepScroll ? window.scrollY : 0
    $('#app').innerHTML = viewFor(parseHash())
    window.scrollTo(0, y)
  }

  /* ===================================================================
   * Navbar
   * =================================================================== */
  function renderNavbar() {
    const hash = location.hash || '#/'
    const isStoreActive = hash === '#/store' || hash.startsWith('#/store/')
    const cartIcon =
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h12l-1.3 12.3a2 2 0 0 1-2 1.7H9.3a2 2 0 0 1-2-1.7L6 7Z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/></svg>'
    const badge = cartCount() > 0 ? `<span class="cart-badge">${cartCount()}</span>` : ''

    const links = CATEGORIES.map((c) => {
      const active = c.to === '#/store' ? isStoreActive : hash === c.to
      return `<a href="${c.to}" class="${active ? 'active' : ''}">${c.label}</a>`
    }).join('')

    $('#navbar').innerHTML = `
      <div class="navbar-inner">
        <a href="#/" class="brand" aria-label="Pera inicio">
          <img src="assets/pear-logo.svg" width="18" height="18" alt="" />
          <span>Pera</span>
        </a>
        <nav class="nav-links">${links}</nav>
        <div class="nav-right">
          <a href="#/cart" class="cart-link" aria-label="Carrito">
            ${cartIcon}
            ${badge}
          </a>
        </div>
      </div>`
  }

  /* ===================================================================
   * Acciones (delegación de eventos)
   * =================================================================== */
  function rerenderDetail(p) {
    renderView(true)
  }

  function handleAction(action, el) {
    const id = el.dataset.id
    const p = id ? findProduct(id) : null

    switch (action) {
      case 'add': {
        if (p) {
          const item = el.dataset.model
            ? buildCartItem(p, {
                model: el.dataset.model,
                storage: el.dataset.storage,
                color: el.dataset.color,
              })
            : buildCartItem(p)
          addToCart(item)
          showToast(`${item.name} añadido al carrito 🍐`)
        }
        break
      }
      case 'inc':
        incItem(id)
        break
      case 'dec':
        decItem(id)
        break
      case 'remove':
        removeItem(id)
        break
      case 'clear':
        clearCart()
        break
      case 'checkout':
        showToast('¡Pedido realizado! Gracias por comprar en Pera. 🍐')
        state.cart = []
        saveCart()
        renderNavbar()
        renderView()
        break
      case 'compare-color': {
        if (p && p.models) {
          state.compare.cols[el.dataset.model].color = el.dataset.color
          renderView(true)
        }
        break
      }
      case 'compare-storage': {
        if (p && p.models) {
          state.compare.cols[el.dataset.model].storage = el.dataset.value
          renderView(true)
        }
        break
      }
      case 'model': {
        if (p && p.models) {
          const d = detailState(p)
          d.model = el.dataset.value
          d.color = p.models[d.model].colors[0]
          rerenderDetail(p)
        }
        break
      }
      case 'storage': {
        if (p && p.models) {
          detailState(p).storage = el.dataset.value
          rerenderDetail(p)
        }
        break
      }
      case 'view': {
        if (p && p.models) {
          detailState(p).view = el.dataset.value
          rerenderDetail(p)
        }
        break
      }
      case 'color': {
        if (p && p.models) {
          detailState(p).color = el.dataset.color
          rerenderDetail(p)
        } else if (p) {
          state.colors[id] = el.dataset.color
          rerenderDetail(p)
        }
        break
      }
    }
  }

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]')
    if (el) handleAction(el.dataset.action, el)
  })

  window.addEventListener('hashchange', () => {
    renderNavbar()
    renderView()
  })

  /* ===================================================================
   * Arranque
   * =================================================================== */
  function init() {
    renderNavbar()
    renderView()

    // Si lo sirve el backend, usa los datos de la API en vez de los locales
    if (location.protocol === 'http:' || location.protocol === 'https:') {
      fetch('/api/products')
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (Array.isArray(data) && data.length) {
            state.products = data
            renderView()
          }
        })
        .catch(() => {})
    }
  }

  document.addEventListener('DOMContentLoaded', init)
})()
