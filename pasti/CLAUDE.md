# Booty Builder Food App (cartella `pasti`): istruzioni per Claude

App web italiana (GitHub Pages) per segnare calorie e macronutrienti a voce, con pesi a crudo o a cotto. Usata soprattutto su iPhone, installata sulla schermata Home.
Online: https://luka2pac-cyber.github.io/trening/pasti/

## Regole
- Lavora SOLO nella cartella `pasti/`. `poraba/` e i file nella cartella principale sono di un'altra persona: non toccarli.
- Prima di iniziare: `git pull`. Più persone modificano questo repository.
- Niente dati personali nel codice: il repository è pubblico.
- Mai inventare valori nutrizionali. Vengono solo dalle banche dati in `strumenti/dati/`. Se un alimento manca, dillo.
- Dopo ogni pubblicazione dai alla persona il link dell'app. GitHub Pages impiega circa un minuto.
- Testi dell'app in italiano, semplici.

## File
- `index.html`: struttura e stile. `app.js`: tutta la logica (diario, ricerca, voce, foto, obiettivi, pesca).
- `parse.js`: trasforma il parlato italiano in alimenti e quantità. Nessuna IA e nessuna rete.
- `foods.js`: alimenti, GENERATO. Non modificarlo a mano: cambia `strumenti/genera.py` e rilancialo.
- `sw.js`: uso offline. `ocr/`: lettura etichette sul telefono (PaddleOCR con ONNX Runtime Web), `lettore.js` è il worker. `etichetta.js`: dalle righe di testo ai valori per 100 g (colonna giusta, kJ/kcal, conto dei macronutrienti). `pesca-*.png`: icona.

## Aggiungere o cambiare un alimento
1. In `strumenti/genera.py` aggiungi una riga `F('Nome','gruppo',crudo,cotto,'alias1,alias2',{'pezzo':grammi})`. Il riferimento è l'ID della tabella svizzera (es. `'800'`) oppure `'u'` + nome USDA esatto. `None` se manca lo stato.
   Gruppi: `c` cereali, `l` legumi, `p` patate, `m` carne, `f` pesce (questi chiedono crudo/cotto); `v` verdura, `r` frutta, `e` uova, `o` altro.
2. `cd strumenti && python3 genera.py` e poi `node prova.js`. Deve uscire «Tutto a posto».
- Molte voci in blocco: elenco `Nome|gruppo|USDA crudo o pronto|USDA cotto|alias` in `genera.py`. I nomi mostrati sono in italiano. `ALIAS_CH`: altri nomi per le voci svizzere.
- Un alimento sconosciuto viene cercato da solo online (Open Food Facts, `online()` in `app.js`): la scelta diventa un cibo personale e viene ricordata, senza aggiornare l'app.
- `strumenti/nuovi.txt`: altre voci USDA, stesso formato. `strumenti/ricette.txt`: piatti pronti; si scrivono solo ingredienti e grammi di una porzione, i valori li calcola `genera.py`.
- `strumenti/dati/marche.txt`: prodotti di marca copiati dall'etichetta, sempre con la fonte.
- `BASE` = nome semplice per i cibi generici, `SEMPLICI` = altri cibi da mostrare per primi, `CERCA` = parola con cui un cibo deve uscire per primo. La lista «Cibi base» è `STAPLE` in `app.js`.
- L'`id` nasce dal primo nome in `F(...)`: non rinominarlo, usa `BASE`. Altrimenti si perdono le scelte ricordate.
- USDA: i carboidrati totali sono già convertiti in disponibili (meno le fibre). Tabella svizzera: le voci per 100 ml sono convertite con la densità.

## Schermata principale (scelta da Luka)
- In alto minimale: logo, giorno, contatore con «Restano» grande e «Obiettivo», le kcal mangiate in rosa che viaggiano con la freccia, macro in una riga. Niente altri disegni.
- Oltre l'obiettivo: numero rosso con «+», zona rossa ferma (non deve lampeggiare); a ogni aggiunta scossone e vibrazione di numero e freccia per 5 secondi.
- Un tocco sul contatore apre «Cosa mi manca?». «I miei prodotti» sta in Cerca. La media è nella settimana.
- Sotto il contatore corre il personaggio scelto (pesca, maialino, atleta), piccolo, senza frasi sullo stato e con «cambia» appena visibile. Si nasconde in Obiettivi, Aspetto (`flag('pista')` = '0').
- Le sezioni dei pasti e la barra in basso piacciono così: non cambiarle.

## Da non rompere
- Il diario sta solo nel telefono, in `localStorage`, chiave `pasti_v1`. Non cambiare chiave o formato senza una migrazione: si perderebbero i pasti.
- A ogni modifica pubblicata aumenta la versione in `sw.js` (`pasti-v11` -> `pasti-v12`), altrimenti il telefono può tenere file vecchi.
- iPhone: il microfono deve partire direttamente dal tocco, campi di testo di almeno 16px, i fogli seguono `visualViewport` (tastiera), rispetta `safe-area-inset`.
- Se l'app non è sicura di un alimento, del peso o di crudo/cotto, deve chiedere, non indovinare.
- Colori: bordeaux `#6E1B33` e `#4A0F20`, cipria `#F7E6E1`, rosa `#FF5C93`. Caratteri: DM Serif Display e Manrope.

- Foto dell'etichetta: il pulsante deve aprire subito la fotocamera (`capture`), la foto resta sul telefono, e un valore non letto resta vuoto. Non avviare il lettore (`reader()`) prima della fotocamera: su Android la memoria occupata fa chiudere il browser. Su Android la foto si scatta dentro l'app (`openCam`), su iPhone con `capture`: non tornare a `capture` su Android. Dopo la foto si scrivono subito i grammi mangiati e il pasto nella stessa schermata (`openNew`, `cb.qty`). Se cambi un modello in `ocr/`, aumenta `R` in `sw.js`.

## Fonti (da lasciare citate nell'app)
Banca dati svizzera dei valori nutritivi (USAV); USDA SR Legacy tramite TempoLife, tempolife.app, CC BY 4.0; Open Food Facts (ODbL); porzioni LARN.

- A ogni pubblicazione aumenta insieme `C` in `sw.js` e il `?v=` degli script in `index.html`: così chi ha già l'app non resta con un misto di file vecchi e nuovi.
