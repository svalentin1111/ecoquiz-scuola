// --- VARIABILI GLOBALI DOM ---
// Due funzioni per rendere più breve la ricerca degli elementi nella pagina
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

const navButtons = $$('.nav-btn');
const sections = $$('.page-section');
const btnInizia = $('#btn-inizia');

// --- NAVIGAZIONE SCHEDE ---
// Questa funzione nasconde tutte le sezioni e mostra solo quella richiesta
const cambiaScheda = (targetId) => {
    // Rimuove lo stato attivo da tutti i pulsanti del menu
    navButtons.forEach(btn => btn.classList.remove('active'));
    // Nasconde tutte le sezioni togliendo anche l'animazione
    sections.forEach(sec => {
        sec.classList.add('hidden');
        sec.classList.remove('fade-in');
    });

    // Cerca il pulsante appena cliccato e lo evidenzia
    $(`.nav-btn[data-target="${targetId}"]`)?.classList.add('active');
    
    // Mostra la sezione scelta e le applica l'animazione di entrata con un piccolo ritardo per renderla visibile
    const targetSection = $(`#${targetId}`);
    targetSection.classList.remove('hidden');
    setTimeout(() => targetSection.classList.add('fade-in'), 10);
};

// Collega il click di ogni pulsante del menu alla funzione di cambio scheda
navButtons.forEach(btn => btn.addEventListener('click', () => cambiaScheda(btn.dataset.target)));
btnInizia.addEventListener('click', () => cambiaScheda('quiz'));

// --- ACCORDION GUIDA ---
// Gestisce l'apertura e la chiusura delle domande frequenti
$$('.accordion-item').forEach(item => {
    item.querySelector('.accordion-header').addEventListener('click', () => {
        // Chiude tutte le altre schede aperte impostando la loro altezza a zero
        $$('.accordion-item').forEach(other => {
            if (other !== item) {
                other.classList.remove('active');
                other.querySelector('.accordion-content').style.maxHeight = null;
            }
        });
        
        // Apre o chiude la scheda cliccata calcolando la sua altezza reale con scrollHeight
        item.classList.toggle('active');
        const content = item.querySelector('.accordion-content');
        content.style.maxHeight = item.classList.contains('active') ? content.scrollHeight + "px" : null;
    });
});

// --- CONSIGLIO CASUALE ---
const arrayConsigli = [
    "Schiaccia sempre le bottiglie di plastica per il lungo.",
    "Non inserire la ceramica o il pirex nel contenitore del vetro.",
    "Sciacqua i contenitori di cibo in plastica e vetro prima di buttarli.",
    "Il cartone della pizza unto va nell'organico, pulito nella carta.",
    "Non buttare i farmaci scaduti nell'indifferenziata.",
    "I tovaglioli sporchi di cibo vanno nel bidone dell'organico.",
    "Evita i sacchetti di plastica per gettare la carta.",
    "Le lampadine a risparmio energetico vanno portate all'isola ecologica."
];

// Mostra un consiglio casuale estraendo un numero a caso in base alla lunghezza dell'array
$('#btn-random-tip').addEventListener('click', () => {
    const textRandomTip = $('#random-tip-text');
    textRandomTip.style.opacity = 0;
    setTimeout(() => {
        textRandomTip.innerText = arrayConsigli[Math.floor(Math.random() * arrayConsigli.length)];
        textRandomTip.style.opacity = 1;
    }, 200);
});

// --- LOGICA QUIZ ---
// Lista di tutti i rifiuti del gioco con le risposte corrette e le spiegazioni
const rifiuti = [
    { nome: "Scontrino", emoji: "🧾", corretto: "indifferenziata", spiegazione: "La carta termica inquina la carta normale." },
    { nome: "Cartone Pizza (Unto)", emoji: "🍕", corretto: "organico", spiegazione: "L'olio impedisce il riciclo della cellulosa." },
    { nome: "Bottiglia d'Acqua", emoji: "💧", corretto: "plastica", spiegazione: "Il PET è riciclabile al 100%." },
    { nome: "Giornale Vecchio", emoji: "📰", corretto: "carta", spiegazione: "Perfetto per la carta, purché non bagnato." },
    { nome: "Barattolo Marmellata", emoji: "🍯", corretto: "vetro", spiegazione: "Si ricicla all'infinito. Togli il tappo." },
    { nome: "Blister Pillole", emoji: "💊", corretto: "plastica", spiegazione: "Essendo poliaccoppiato va nella plastica/metalli." },
    { nome: "Tappo di Sughero", emoji: "🍾", corretto: "organico", spiegazione: "100% naturale, perfetto per il compostaggio." },
    { nome: "Lattina Bibita", emoji: "🥫", corretto: "plastica", spiegazione: "Spesso raccolta col multimateriale." },
    { nome: "Tazzina Rotta", emoji: "☕", corretto: "indifferenziata", spiegazione: "La ceramica rovina il riciclo del vetro." },
    { nome: "Smartphone", emoji: "📱", corretto: "raee", spiegazione: "È un Rifiuto RAEE. Va all'Ecocentro." }
];

let indiceCorrente = 0; 
let punteggio = 0;
const elRifiuto = $('#rifiuto-corrente');
const modal = $('#feedback-modal');

$('#total').innerText = rifiuti.length;

// Prepara la visualizzazione della prossima domanda del quiz
const caricaRifiuto = () => {
    // Ripulisce le animazioni del turno precedente
    elRifiuto.classList.remove('shake', 'bounce');
    
    // Se ci sono ancora domande da fare, aggiorna testi e barra di avanzamento
    if (indiceCorrente < rifiuti.length) {
        $('#progress').innerText = indiceCorrente + 1;
        $('#progress-bar-fill').style.width = `${(indiceCorrente / rifiuti.length) * 100}%`;
        
        $('#nome-rifiuto').innerText = rifiuti[indiceCorrente].nome;
        $('#emoji-rifiuto').innerText = rifiuti[indiceCorrente].emoji;
        
        elRifiuto.style.display = 'block';
        elRifiuto.style.opacity = '1';
        elRifiuto.setAttribute('draggable', 'true');
    } else {
        // Se le domande sono finite, mostra la schermata finale calcolando il grado in base al punteggio
        $('#progress-bar-fill').style.width = "100%";
        elRifiuto.style.display = 'none';
        
        let titolo = punteggio === rifiuti.length ? "🏆 Maestro dell'Ambiente" :
                     punteggio >= rifiuti.length - 2 ? "⭐ Cittadino Modello" :
                     punteggio >= rifiuti.length / 2 ? "👍 Apprendista Ecologico" : "⚠️ Inquinatore Distratto";

        $('#modal-icon').innerText = "🌟";
        $('#modal-title').innerText = "Quiz Terminato.";
        $('#modal-title').style.color = "var(--primary)";
        $('#modal-text').innerHTML = `Hai totalizzato <b>${punteggio} su ${rifiuti.length}</b>.<br><br>Grado: <h3>${titolo}</h3>`;
        
        const btnNext = $('#btn-next');
        btnNext.innerHTML = 'Rigioca <i class="fa-solid fa-rotate-right"></i>';
        btnNext.onclick = () => location.reload();
        
        modal.classList.add('active');
    }
};

// --- DRAG AND DROP ---
// Quando l'utente inizia a trascinare, salviamo la risposta corretta e la spiegazione nella memoria dell'evento
elRifiuto.addEventListener('dragstart', (e) => {
    e.dataTransfer.setData('corretto', rifiuti[indiceCorrente].corretto);
    e.dataTransfer.setData('spiegazione', rifiuti[indiceCorrente].spiegazione);
});

$$('.bidone').forEach(bidone => {
    // PreventDefault è obbligatorio qui per permettere al browser di accettare il rilascio dell'oggetto
    bidone.addEventListener('dragover', e => { e.preventDefault(); bidone.classList.add('drag-over'); });
    bidone.addEventListener('dragleave', () => bidone.classList.remove('drag-over'));
    
    // Gestisce il momento in cui l'utente rilascia il rifiuto sul bidone
    bidone.addEventListener('drop', e => {
        e.preventDefault(); 
        bidone.classList.remove('drag-over');
        if (modal.classList.contains('active')) return; 

        // Recupera la risposta giusta salvata prima e la confronta con il tipo del bidone scelto
        let isCorretto = (bidone.dataset.tipo === e.dataTransfer.getData('corretto'));
        valutaRisposta(isCorretto, e.dataTransfer.getData('spiegazione'));
    });
});

// Mostra il risultato della scelta e aggiorna il punteggio
const valutaRisposta = (isCorretto, spiegazione) => {
    elRifiuto.setAttribute('draggable', 'false');
    // Applica un'animazione diversa se si indovina o si sbaglia
    elRifiuto.classList.add(isCorretto ? 'bounce' : 'shake');
    
    if (isCorretto) $('#score').innerText = ++punteggio;

    $('#modal-icon').innerText = isCorretto ? "🎉" : "❌"; 
    $('#modal-title').innerText = isCorretto ? "Bravissimo." : "Ops. Errore."; 
    $('#modal-title').style.color = isCorretto ? "var(--primary)" : "var(--c-raee)";
    $('#modal-text').innerHTML = `<strong>Spiegazione:</strong><br>${spiegazione}`;
    
    // Attende che finisca l'animazione prima di far scomparire il rifiuto e mostrare la finestra modale
    setTimeout(() => { 
        elRifiuto.style.opacity = '0'; 
        modal.classList.add('active'); 
    }, 400);
};

$('#btn-next').addEventListener('click', () => {
    modal.classList.remove('active');
    indiceCorrente++;
    setTimeout(caricaRifiuto, 300);
});

caricaRifiuto(); // Avvio il quiz all'apertura