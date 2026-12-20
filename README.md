# AUTO MANAGER 1.0

Prima versione MVP multipiattaforma realizzata con Expo + React Native.

## Funzioni presenti
- Dashboard con spese del mese e spesa totale.
- Garage: aggiunta e rimozione auto.
- Rifornimenti: GPL, benzina, diesel, metano ed elettrico.
- Calcolo del prezzo unitario.
- Spese per manutenzione, assicurazione, bollo, revisione, pneumatici, parcheggio e altro.
- Cronologia con eliminazione dei movimenti.
- Salvataggio locale automatico tramite AsyncStorage.

## Avvio da computer
1. Installa Node.js LTS.
2. Estrai la cartella.
3. Apri il terminale nella cartella ed esegui `npm install`.
4. Esegui `npx expo start`.
5. Installa Expo Go sul telefono e scansiona il QR code.

## Avvio e modifica da iPhone
Puoi usare Expo Snack dal browser su https://snack.expo.dev:
1. Crea un nuovo Snack.
2. Sostituisci il contenuto di App.js con il file App.js di questo progetto.
3. Aggiungi la dipendenza `@react-native-async-storage/async-storage` dalla sezione Dependencies.
4. Apri il progetto con Expo Go.

## Note
Questa è una versione iniziale di prova: i dati sono salvati solo sul dispositivo e non vengono sincronizzati o sottoposti a backup cloud.
Le notifiche, gli avvisi di scadenza, esportazione PDF, autenticazione, acquisti in-app e pubblicazione sugli store non sono ancora implementati.
Prima della pubblicazione commerciale serviranno test su dispositivi reali, privacy policy, verifica delle dipendenze e configurazione degli account sviluppatore.
