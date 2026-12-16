<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import KeyPad from '@/components/KeyPad.vue'
import ResultsTable from '@/components/ResultsTable.vue'
import ScoreBoard from '@/components/ScoreBoard.vue'
import { useGameStore } from '@/stores/game'
import { socket } from '@/services/socket'

const store = useGameStore()
const nom = ref('')
const tecles = ['A', 'S', 'D', 'F']
const tempsObjectiu = { A: 2, S: 4, D: 5, F: 7 }
const jugant = ref(false)
const resultats = ref([])
const connectat = ref(false)
const errorFinal = ref(0)
let tempsInici = 0

const premudes = computed(() => resultats.value.map(r => r.tecla))

function entrar() {
  if (nom.value.trim() === '') return
  store.guardarNom(nom.value.trim())
}

function iniciarPartida() {
  resultats.value = []
  errorFinal.value = 0
  jugant.value = true
  tempsInici = performance.now()
}

function rebreTecla(tecla) {
  if (!jugant.value || !tecles.includes(tecla) || premudes.value.includes(tecla)) return

  // Calculem el temps en segons sense mostrar el cronòmetre.
  const tempsReal = (performance.now() - tempsInici) / 1000
  const objectiu = tempsObjectiu[tecla]
  const error = tempsReal - objectiu

  resultats.value.push({
    tecla: tecla,
    objectiu: objectiu,
    tempsReal: Number(tempsReal.toFixed(2)),
    error: Number(error.toFixed(2))
  })

  if (resultats.value.length === tecles.length) {
    jugant.value = false
    let errorTotal = 0
    for (let i = 0; i < resultats.value.length; i++) {
      errorTotal += Math.abs(resultats.value[i].error)
    }
    errorFinal.value = Number(errorTotal.toFixed(2))
    store.guardarPartida(errorFinal.value)

    // Compartim el resultat amb els altres navegadors.
    socket.emit('resultat', {
      nom: store.nomJugador,
      errorTotal: errorFinal.value
    })
  }
}

function teclaFisica(event) {
  if (event.repeat) return
  if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') return
  rebreTecla(event.key.toUpperCase())
}

function rebreClassificacio(dades) {
  store.actualitzarClassificacio(dades)
}

function alConnectar() {
  connectat.value = true
}

function alDesconnectar() {
  connectat.value = false
}

onMounted(() => {
  window.addEventListener('keydown', teclaFisica)
  socket.on('connect', alConnectar)
  socket.on('disconnect', alDesconnectar)
  socket.on('classificacio', rebreClassificacio)
  socket.connect()
})

onUnmounted(() => {
  window.removeEventListener('keydown', teclaFisica)
  socket.off('connect', alConnectar)
  socket.off('disconnect', alDesconnectar)
  socket.off('classificacio', rebreClassificacio)
  socket.disconnect()
})
</script>

<template>
  <main>
    <h1>TIME ATTACK</h1>
    <form v-if="!store.nomJugador" @submit.prevent="entrar">
      <h2>Benvingut a TIME ATTACK!</h2>
      <label for="nom">Nom del jugador</label>
      <input id="nom" v-model="nom" maxlength="40" placeholder="Introdueix el teu nom" required>
      <button type="submit">Entrar al joc</button>
    </form>
    <div v-else>
      <h2>Hola, {{ store.nomJugador }}!</h2>
      <p>{{ connectat ? 'Connectat al servidor' : 'Sense connexió al servidor. Pots jugar en local.' }}</p>
      <ScoreBoard />
      <h2>Joc</h2>
      <p>Prem A als 2 s, S als 4 s, D als 5 s i F als 7 s.</p>
      <p>No pots veure el cronòmetre. Com menys error, millor!</p>
      <button :disabled="jugant" @click="iniciarPartida">Iniciar partida</button>
      <p v-if="jugant">Partida en marxa! Tecles premudes: {{ premudes.length }}/4</p>
      <KeyPad :tecles="tecles" :bloquejat="!jugant" :premudes="premudes" @premuda="rebreTecla" />
      <div v-if="!jugant && resultats.length === tecles.length">
        <ResultsTable :resultats="resultats" />
        <p>Error total: {{ errorFinal }} s</p>
      </div>
    </div>
  </main>
</template>
