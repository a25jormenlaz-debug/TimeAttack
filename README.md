# TIME ATTACK — AEA 2

Joc de precisió temporal de 2n DAW. Aquesta és la versió final que incorpora els tres prototipus de la pràctica.

## Funcionament

- Prem A, S, D i F als 2, 4, 5 i 7 segons, respectivament, sense veure el cronòmetre.
- Cada tecla només es pot prémer una vegada (amb el ratolí o el teclat).
- L'error total és la suma dels valors absoluts dels errors individuals. Com menys error, millor.
- Pinia guarda l'historial local mentre l'aplicació està oberta.
- Socket.IO comparteix la classificació global entre navegadors.

## Executar en local

Cal Node.js (recomanat 22) i npm. Obre dos terminals des de l'arrel del projecte.

Terminal 1 (servidor):

```bash
cd server
npm install
npm start
```

Alternativament, dins de `server`, amb Docker: `docker compose up --build -d`.
Comprova `http://localhost:3000/health`.

Terminal 2 (client):

```bash
cd client
npm install
npm run dev -- --port 5173 --strictPort
```

Obre l'adreça que indica Vite (habitualment `http://localhost:5173/timeattack/`).

## Estructura

- `client/src/views/GameBoardView.vue`: lògica del joc i comunicació Socket.IO.
- `client/src/components/KeyPad.vue`: rep props i emet `premuda`.
- `client/src/components/ResultsTable.vue`: mostra els resultats rebuts amb props.
- `client/src/components/ScoreBoard.vue`: historial i classificació amb Pinia.
- `client/src/stores/game.js`: nom, partides i classificació.
- `client/src/services/socket.js`: connexió Socket.IO.
- `server/src/server.js`: servidor de classificació.

El backend està basat en el [repositori del professor](https://github.com/alvaroph/backend_TIME_ATTACK). S'ha mantingut el protocol `resultat` i `classificacio`, i s'ha configurat CORS per indicar l'origen del client. No calen sales ni base de dades.

## Desplegament a LABS

1. Tria un port lliure i autoritzat del rang 10000–60000 per al backend. `55556` és només l'exemple de la guia.
2. Puja `server/` amb FileZilla a una carpeta del teu espai LABS (fora de l'arrel web). No pugis `node_modules`.
3. Connecta't per SSH, entra a la carpeta i executa `npm install`. Arrenca el servidor, substituint el port i el domini d'exemple pels teus:

   ```bash
   PORT=55556 CLIENT_ORIGIN=https://usuari.daw.inspedralbes.cat npm start
   ```

   Per deixar-lo en funcionament després de tancar SSH, utilitza el mètode de processos persistents autoritzat a LABS. Consulta el professor si no el coneixes.
4. A `client/`, copia `.env.production.example` a `.env.production` i posa la URL real del backend (no el domini d'exemple). Si el frontend és HTTPS, el backend també ha de ser accessible amb HTTPS per evitar contingut mixt. Utilitza l'endpoint HTTPS o el proxy invers autoritzat de LABS. No desactivis la seguretat del navegador.
5. La configuració de Vite assumeix que el client es publicarà a `/timeattack/`. Si utilitzes un subdomini propi a l'arrel, elimina `base: '/timeattack/'` de `vite.config.js`.
6. Executa `npm install` i `npm run build` dins de `client/`. Puja **el contingut** de `client/dist/` a la carpeta web `timeattack/` (o a l'arrel del subdomini).
7. Obre el teu enllaç i comprova la connexió. Juga des de dos navegadors amb noms diferents i verifica que tots dos reben la classificació sense recarregar.

El repositori GitHub és independent del desplegament. No publiquis claus ni credencials. `.env.production` és local i la URL de Socket.IO es compila dins del client. El backend guarda els resultats en memòria i els perd en reiniciar-se. És un prototip docent: el client calcula els temps i no hi ha autenticació ni protecció contra manipulació de puntuacions. No exposis el servidor directament a Internet sense la configuració i autorització de LABS.

## Comprovacions abans de lliurar

- No es poden prémer les tecles abans de començar ni repetir una tecla.
- La taula de resultats apareix després de quatre pulsacions.
- Una nova partida manté l'historial; es pot esborrar sense alterar la classificació global.
- Dos navegadors comparteixen els resultats; la classificació està ordenada de menor a major error.
- El joc funciona sense connexió i manté l'historial local.
- `npm run build` acaba correctament.
- Els dos enllaços del lliurament funcionen: el repositori GitHub i el joc desplegat.
