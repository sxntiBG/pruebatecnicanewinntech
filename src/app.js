import express from 'express'
import helmet from 'helmet'
import cors from 'cors'
import morgan from 'morgan'
import 'express-async-errors'

import voterRoutes from './routes/voter.routes.js'
import candidateRoutes from './routes/candidate.routes.js'
import voteRoutes from './routes/vote.routes.js'

const app = express()

app.use(helmet())
app.use(cors())
app.use(express.json())
app.use(morgan('dev'))

// Rutas
app.use('/voters', voterRoutes)
app.use('/candidates', candidateRoutes)
app.use('/votes', voteRoutes)

// Inicio
app.get('/', (req, res) => {
  res.json({ ok: true, service: 'API votación - Prueba técnica New Inntech', author: 'Santiago Zapata Ospina' })
})

// Manejo de 404
app.use((req, res) => {
  res.status(404).json({ message: 'Recurso no encontrado' })
})

// Manejo de errores
app.use((err, req, res, next) => {
  console.error(err)
  const status = err.status || 500
  res.status(status).json({
    message: err.message || 'Error interno del servidor',
    details: err.details || undefined
  })
})

export default app