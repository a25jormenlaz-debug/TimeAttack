// Basat en el backend del professor: https://github.com/alvaroph/backend_TIME_ATTACK
import { createServer } from 'node:http'
import { Server } from 'socket.io'

const PORT = Number(process.env.PORT || 3000)
const classificacio = []

const httpServer = createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8')

  if (req.url === '/health') {
    res.writeHead(200)
    res.end(JSON.stringify({ ok: true, resultats: classificacio.length }))
  } else {
    res.writeHead(404)
    res.end(JSON.stringify({ error: 'Ruta no trobada' }))
  }
})

// En producció indiquem l'origen del client amb CLIENT_ORIGIN.
const io = new Server(httpServer, {
  cors: { origin: process.env.CLIENT_ORIGIN || ['http://localhost:5173', 'http://127.0.0.1:5173'] }
})

io.on('connection', (socket) => {
  console.log('Jugador connectat:', socket.id)
  socket.emit('classificacio', classificacio)

  socket.on('resultat', (dades) => {
    if (
      typeof dades?.nom !== 'string' ||
      !dades.nom.trim() ||
      !Number.isFinite(dades.errorTotal) ||
      dades.errorTotal < 0
    ) return

    classificacio.push({
      nom: dades.nom.trim().slice(0, 40),
      errorTotal: dades.errorTotal
    })

    io.emit('classificacio', classificacio)
  })

  socket.on('disconnect', () => {
    console.log('Jugador desconnectat:', socket.id)
  })
})

httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`TIME ATTACK SIMPLE en http://localhost:${PORT}`)
})
