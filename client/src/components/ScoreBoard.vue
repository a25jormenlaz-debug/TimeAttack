<script setup>
import { computed } from 'vue'
import { useGameStore } from '@/stores/game'

const store = useGameStore()

const millorMarca = computed(() => {
  if (store.partides.length === 0) return null
  return Math.min(...store.partides.map(partida => partida.errorTotal))
})

// Ordenem una còpia per no modificar l'array del store.
const classificacioOrdenada = computed(() => {
  return [...store.classificacio].sort((a, b) => a.errorTotal - b.errorTotal)
})
</script>

<template>
  <h2>Historial de partides</h2>
  <p v-if="store.partides.length === 0">Encara no has jugat cap partida.</p>
  <div v-else>
    <p>Millor marca: {{ millorMarca }} s</p>
    <table>
      <thead>
        <tr>
          <th>Partida</th>
          <th>Jugador</th>
          <th>Error total</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="partida in store.partides" :key="partida.id">
          <td>{{ partida.id }}</td>
          <td>{{ partida.nom }}</td>
          <td>{{ partida.errorTotal }} s</td>
        </tr>
      </tbody>
    </table>
    <button @click="store.esborrarPartides()">Esborrar historial</button>
  </div>

  <h2>Classificació global</h2>
  <p v-if="classificacioOrdenada.length === 0">
    Encara no hi ha resultats. Sigues el primer a jugar!
  </p>
  <table v-else>
    <thead>
      <tr>
        <th>Posició</th>
        <th>Jugador</th>
        <th>Error total</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="(resultat, index) in classificacioOrdenada" :key="index" :class="{ millor: index === 0 }">
        <td>{{ index + 1 }}</td>
        <td>{{ resultat.nom }}</td>
        <td>{{ resultat.errorTotal }} s</td>
      </tr>
    </tbody>
  </table>
</template>
