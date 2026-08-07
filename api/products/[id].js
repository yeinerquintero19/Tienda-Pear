const products = require('../../backend/data/products.json')

module.exports = (req, res) => {
  res.setHeader('Content-Type', 'application/json')
  res.setHeader('Access-Control-Allow-Origin', '*')

  const product = products.find((p) => p.id === req.query.id)
  if (!product) {
    return res.status(404).json({ error: 'Producto no encontrado' })
  }
  res.status(200).json(product)
}
