const express = require('express')
const cors = require('cors')
const path = require('path')
const productsRouter = require('./routes/products')

const app = express()
const PORT = process.env.PORT || 4000

app.use(cors())
app.use(express.json())

// API de productos
app.use('/api/products', productsRouter)

// Sirve el frontend estático
app.use(express.static(path.join(__dirname, '..', 'frontend')))

// Ruta catch-all: cualquier otra ruta devuelve el index.html
app.get(/^\/(?!api).*/, (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'))
})

app.listen(PORT, () => {
  console.log(`🍐 Servidor Pera corriendo en http://localhost:${PORT}`)
})
