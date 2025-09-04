import 'dotenv/config'
import mongoose from 'mongoose'
import app from './app.js'

const PORT = process.env.PORT || 4000
const MONGO_URI = process.env.MONGO_URI 

mongoose.set('strictQuery', true)

async function start() {
  try {
    await mongoose.connect(MONGO_URI)
    console.log('Conectado a MongoDB')
    app.listen(PORT, () => {
      console.log(`Servidor escuchando en http://localhost:${PORT}`)
    })
  } catch (err) {
    console.error('Error al iniciar la app:', err)
    process.exit(1)
  }
}

start()