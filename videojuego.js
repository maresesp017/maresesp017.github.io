// Variables globales
let selectedTable = 0;
let cards = [];
let flippedCards = [];
let matchedPairs = 0;
let score = 0;
let time = 0;
let timer;
let medals = {};
const totalPairs = 8; // 16 cartas, 8 pares

// Cargar progreso
function loadProgress() {
    score = parseInt(localStorage.getItem('memoramaScore')) || 0;
    medals = JSON.parse(localStorage.getItem('memoramaMedals')) || {};
    updateUI();
}

// Guardar progreso
function saveProgress() {
    localStorage.setItem('memoramaScore', score);
    localStorage.setItem('memoramaMedals', JSON.stringify(medals));
}

// Actualizar UI
function updateUI() {
    document.getElementById('score').textContent = `Puntuación: ${score} ⭐`;
    for (let i = 0; i <= 10; i++) {
        const medalEl = document.getElementById(`medal-${i}`);
        if (medalEl) {
            medalEl.className = medals[i] ? 'medal earned' : 'medal not-earned';
        }
    }
}

// Seleccionar tabla
function selectTable(table) {
    selectedTable = table;
    document.getElementById('menu').style.display = 'none';
    document.getElementById('game').style.display = 'block';
    startGame();
}

// Iniciar juego
function startGame() {
    cards = generateCards();
    matchedPairs = 0;
    flippedCards = [];
    time = 0;
    document.getElementById('time').textContent = `Tiempo: ${time}s`;
    document.getElementById('message').textContent = '';
    renderGrid();
    timer = setInterval(() => {
        time++;
        document.getElementById('time').textContent = `Tiempo: ${time}s`;
    }, 1000);
}

// Generar cartas
function generateCards() {
    let pairs = [];
    for (let i = 0; i < totalPairs; i++) {
        let multiplier, result;
        if (selectedTable === 0) {
            multiplier = Math.floor(Math.random() * 10) + 1;
            result = multiplier * (Math.floor(Math.random() * 10) + 1);
        } else {
            multiplier = Math.floor(Math.random() * 10) + 1;
            result = selectedTable * multiplier;
        }
        pairs.push({ type: 'operation', content: `${selectedTable === 0 ? (result / multiplier) : selectedTable} × ${multiplier}` });
        pairs.push({ type: 'result', content: result.toString() });
    }
    return shuffle(pairs);
}

// Barajar cartas
function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// Renderizar tablero
function renderGrid() {
    const grid = document.getElementById('grid');
    grid.innerHTML = '';
    cards.forEach((card, index) => {
        const cardEl = document.createElement('div');
        cardEl.className = 'card';
        cardEl.dataset.index = index;
        cardEl.onclick = () => flipCard(index);
        grid.appendChild(cardEl);
    });
}

// Voltear carta
function flipCard(index) {
    if (flippedCards.length >= 2 || cards[index].flipped || cards[index].matched) return;
    const cardEl = document.querySelector(`[data-index="${index}"]`);
    cardEl.classList.add('flipped');
    cardEl.textContent = cards[index].content;
    cards[index].flipped = true;
    flippedCards.push(index);

    if (flippedCards.length === 2) {
        setTimeout(checkMatch, 1000);
    }
}

// Verificar emparejamiento
function checkMatch() {
    const [i1, i2] = flippedCards;
    const card1 = cards[i1];
    const card2 = cards[i2];
    const el1 = document.querySelector(`[data-index="${i1}"]`);
    const el2 = document.querySelector(`[data-index="${i2}"]`);

    if ((card1.type === 'operation' && card2.type === 'result' && parseInt(card2.content) === eval(card1.content.replace('×', '*'))) ||
        (card1.type === 'result' && card2.type === 'operation' && parseInt(card1.content) === eval(card2.content.replace('×', '*')))) {
        el1.classList.add('matched');
        el2.classList.add('matched');
        card1.matched = card2.matched = true;
        matchedPairs++;
        score += 10;
        playSound('correct');
        document.getElementById('message').textContent = '¡Correcto! 🎉';
        setTimeout(() => document.getElementById('message').textContent = '', 1000);
    } else {
        el1.classList.remove('flipped');
        el2.classList.remove('flipped');
        el1.textContent = '';
        el2.textContent = '';
        card1.flipped = card2.flipped = false;
        playSound('wrong');
        document.getElementById('message').textContent = '¡Inténtalo de nuevo! 💡';
        setTimeout(() => document.getElementById('message').textContent = '', 1000);
    }
    flippedCards = [];
    updateUI();
    saveProgress();

    if (matchedPairs === totalPairs) {
        clearInterval(timer);
        medals[selectedTable] = true;
        document.getElementById('message').textContent = `¡Felicidades! Completaste la tabla. 🎊`;
        document.getElementById('message').classList.add('celebration');
        setTimeout(() => document.getElementById('message').classList.remove('celebration'), 2000);
        updateUI();
        saveProgress();
    }
}

// Sonidos con oscilador
function playSound(type) {
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        oscillator.frequency.setValueAtTime(type === 'correct' ? 800 : 400, audioContext.currentTime);
        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.2);
    } catch (e) {}
}

// Mostrar medallas
function showMedals() {
    document.getElementById('menu').style.display = 'none';
    document.getElementById('medals').style.display = 'block';
}

// Reiniciar progreso
function resetProgress() {
    if (confirm('¿Reiniciar todo el progreso?')) {
        score = 0;
        medals = {};
        saveProgress();
        updateUI();
    }
}

// Volver al menú
function backToMenu() {
    clearInterval(timer);
    document.getElementById('game').style.display = 'none';
    document.getElementById('medals').style.display = 'none';
    document.getElementById('menu').style.display = 'block';
}

// Inicializar
loadProgress();
