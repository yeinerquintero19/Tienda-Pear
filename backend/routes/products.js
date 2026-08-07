const { Router } = require('express')
const products = require('../data/products.json')

const router = Router()

// GET /api/products -> lista completa
router.get('/', (req, res) => {
  res.json(products)
})

// GET /api/products/:id -> un producto
router.get('/:id', (req, res) => {
  const product = products.find((p) => p.id === req.params.id)
  if (!product) {
    return res.status(404).json({ error: 'Producto no encontrado' })
  }
  res.json(product)
})

module.exports = router
