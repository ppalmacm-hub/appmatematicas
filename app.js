// Lógica principal de App Matemáticas - Prácticas para Niños
// Control de Vistas, Generación Dinámica, Pizarras de Dibujo, Guardado y Corrección.

let appState = {
    currentView: 'dashboard', // dashboard | creator | play
    savedExams: [],
    activeExam: null, // Ficha que se está resolviendo actualmente
    stats: {
        completedCount: 0,
        perfectCount: 0,
        starsEarned: 0
    }
};

// Referencias a los lienzos de pizarra
let canvasStates = [];

// Inicialización de la aplicación
document.addEventListener('DOMContentLoaded', () => {
    loadFromLocalStorage();
    renderDashboard();
    setupNavigation();
    setupCreatorFormDefaults();
    
    // Escuchar el evento de impresión para sincronizar el nombre del alumno
    window.onbeforeprint = () => {
        if (appState.activeExam) {
            const nameInput = document.getElementById('studentName');
            if (nameInput) appState.activeExam.studentName = nameInput.value;
        }
    };
});

// --- PERSISTENCIA Y LOCALSTORAGE ---
function loadFromLocalStorage() {
    const saved = localStorage.getItem('app_matematicas_exams');
    if (saved) {
        try {
            appState.savedExams = JSON.parse(saved);
        } catch (e) {
            appState.savedExams = [];
        }
    }
    
    const savedStats = localStorage.getItem('app_matematicas_stats');
    if (savedStats) {
        try {
            appState.stats = JSON.parse(savedStats);
        } catch (e) {
            appState.stats = { completedCount: 0, perfectCount: 0, starsEarned: 0 };
        }
    }
}

function saveToLocalStorage() {
    localStorage.setItem('app_matematicas_exams', JSON.stringify(appState.savedExams));
    localStorage.setItem('app_matematicas_stats', JSON.stringify(appState.stats));
}


// --- NAVEGACIÓN ENTRE VISTAS ---
function setupNavigation() {
    // Vincular botones globales de navegación
    document.querySelectorAll('.go-dashboard').forEach(btn => {
        btn.addEventListener('click', () => switchView('dashboard'));
    });
    
    document.querySelectorAll('.go-creator').forEach(btn => {
        btn.addEventListener('click', () => switchView('creator'));
    });
}

function switchView(viewName) {
    appState.currentView = viewName;
    
    // Ocultar todas las vistas y mostrar la seleccionada
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
    });
    
    const targetView = document.getElementById(`view-${viewName}`);
    if (targetView) targetView.classList.add('active');
    
    // Acciones adicionales al cambiar de vista
    if (viewName === 'dashboard') {
        renderDashboard();
    } else if (viewName === 'creator') {
        setupCreatorFormDefaults();
    }
    
    // Hacer scroll arriba
    window.scrollTo({ top: 0, behavior: 'smooth' });
}


// --- RENDERIZAR DASHBOARD ---
function renderDashboard() {
    // Actualizar Estadísticas visuales
    document.getElementById('stat-completed').textContent = appState.stats.completedCount;
    document.getElementById('stat-perfect').textContent = appState.stats.perfectCount;
    document.getElementById('stat-stars').textContent = '⭐'.repeat(Math.min(10, appState.stats.starsEarned)) || '0 ⭐';

    const listContainer = document.getElementById('exams-list-container');
    listContainer.innerHTML = '';
    
    if (appState.savedExams.length === 0) {
        listContainer.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📝</div>
                <h3>¡No hay fichas generadas todavía!</h3>
                <p>Haz clic en "Crear Ficha Mágica" para armar una nueva prueba personalizada.</p>
            </div>
        `;
        return;
    }
    
    // Ordenar de más nuevas a más viejas
    const sortedExams = [...appState.savedExams].reverse();
    
    sortedExams.forEach(exam => {
        const card = document.createElement('div');
        card.className = 'exam-card';
        
        // Crear un resumen de qué contiene
        let contents = [];
        if (exam.sums.length > 0) contents.push(`${exam.sums.length} sumas`);
        if (exam.subtractions.length > 0) contents.push(`${exam.subtractions.length} restas`);
        if (exam.inlineMults.length > 0 || exam.largeMults.length > 0) contents.push('multiplicaciones');
        if (exam.problems.length > 0) contents.push(`${exam.problems.length} problemas`);
        
        const contentStr = contents.join(', ');
        
        card.innerHTML = `
            <div>
                <div class="exam-card-title">✨ ${exam.title || 'Ficha de Práctica'}</div>
                <div class="exam-card-meta">
                    <span class="exam-badge">${exam.date || 'Sin fecha'}</span>
                    <span class="exam-badge" style="background:#e0f2fe; color:#0369a1;">${contentStr}</span>
                </div>
            </div>
            <div class="exam-card-actions">
                <button class="btn-pink" onclick="playExam('${exam.id}')">🎯 Jugar</button>
                <button class="btn-blue" onclick="printExamDirectly('${exam.id}')">🖨️ Imprimir</button>
                <button class="btn-delete" onclick="deleteExam('${exam.id}')">🗑️</button>
            </div>
        `;
        listContainer.appendChild(card);
    });
}


// --- CONFIGURACIÓN DE VALORES POR DEFECTO DEL CREADOR ---
function setupCreatorFormDefaults() {
    const today = new Date();
    const dd = String(today.getDate()).padStart(2, '0');
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const yyyy = today.getFullYear();
    
    // Sugerir un nombre de ficha divertida para niña de 8 años
    const examNames = [
        "Desafío de las Estrellas",
        "Aventura Matemática Mágica",
        "Misión Gatito Matemático",
        "Ficha Súper Campeona",
        "Práctica de Genias",
        "El Laberinto de Números"
    ];
    const randomName = examNames[Math.floor(Math.random() * examNames.length)];
    
    document.getElementById('creator-title').value = randomName;
    document.getElementById('creator-date').value = `${dd}/${mm}/${yyyy}`;
}


// --- GENERACIÓN DE FICHA ---
function generateNewExam() {
    const title = document.getElementById('creator-title').value.trim() || "Ficha de Matemáticas";
    const date = document.getElementById('creator-date').value.trim() || "Hoy";
    
    // Configuración de Sumas
    const sumsCount = parseInt(document.getElementById('sums-count').value);
    const sumsDigits = parseInt(document.getElementById('sums-digits').value);
    const sumsCarry = document.getElementById('sums-carry').checked;
    
    // Configuración de Restas
    const subsCount = parseInt(document.getElementById('subs-count').value);
    const subsDigits = parseInt(document.getElementById('subs-digits').value);
    const subsBorrow = document.getElementById('subs-borrow').checked;
    
    // Configuración de Tablas
    const inlineMultsCount = parseInt(document.getElementById('inline-mult-count').value);
    const selectedTables = [];
    document.querySelectorAll('.mult-table-checkbox:checked').forEach(cb => {
        selectedTables.push(parseInt(cb.value));
    });
    
    // Configuración de Multiplicaciones grandes
    const largeMultCount = parseInt(document.getElementById('large-mult-count').value);
    const largeDigitsLeft = parseInt(document.getElementById('large-mult-digits').value);
    
    // Configuración de Problemas
    const problemsCount = parseInt(document.getElementById('problems-count').value);
    
    // Generación física de datos
    const sums = [];
    for (let i = 0; i < sumsCount; i++) {
        sums.push(window.MathGenerator.generateSum(sumsDigits, sumsCarry));
    }
    
    const subtractions = [];
    for (let i = 0; i < subsCount; i++) {
        subtractions.push(window.MathGenerator.generateSubtraction(subsDigits, subsBorrow));
    }
    
    const inlineMults = [];
    if (inlineMultsCount > 0 && selectedTables.length > 0) {
        for (let i = 0; i < inlineMultsCount; i++) {
            inlineMults.push(window.MathGenerator.generateInlineMultiplication(selectedTables));
        }
    }
    
    const largeMults = [];
    for (let i = 0; i < largeMultCount; i++) {
        largeMults.push(window.MathGenerator.generateLargeMultiplication(largeDigitsLeft, 5));
    }
    
    // Extraer problemas de base de datos
    const problems = [];
    if (problemsCount > 0) {
        // Tipos disponibles: sumas, restas, multiplicaciones
        const types = ['sumas', 'restas', 'multiplicaciones'];
        let addedIds = new Set();
        
        // Intentar repartir equitativamente
        for (let i = 0; i < problemsCount; i++) {
            const currentType = types[i % types.length];
            const pool = PROBLEMS_DATABASE[currentType];
            
            // Buscar un problema no repetido
            let available = pool.filter(p => !addedIds.has(p.id));
            if (available.length === 0) {
                available = pool; // Fallback a repetir si la base de datos es chica
            }
            
            const selectedProblem = available[Math.floor(Math.random() * available.length)];
            problems.push({...selectedProblem});
            addedIds.add(selectedProblem.id);
        }
    }
    
    // Desafío extra
    const hasChallenge = document.getElementById('challenge-enable').checked;
    let challenge = null;
    if (hasChallenge) {
        challenge = window.MathGenerator.generateChallenge('medium');
    }
    
    // Crear el objeto Examen completo
    const newExam = {
        id: 'exam_' + Date.now(),
        title: title,
        date: date,
        studentName: '',
        sums: sums,
        subtractions: subtractions,
        inlineMults: inlineMults,
        largeMults: largeMults,
        problems: problems,
        challenge: challenge
    };
    
    // Guardar en la base local
    appState.savedExams.push(newExam);
    saveToLocalStorage();
    
    // Ir a jugar esta ficha de una
    loadExamIntoPlayer(newExam);
}


// --- INICIAR MODO EXAMEN / JUGAR ---
function playExam(examId) {
    const exam = appState.savedExams.find(e => e.id === examId);
    if (exam) {
        loadExamIntoPlayer(exam);
    }
}

function loadExamIntoPlayer(exam) {
    appState.activeExam = exam;
    switchView('play');
    
    // Titular
    document.getElementById('play-title-display').textContent = exam.title;
    
    // Campos Alumno
    const nameInput = document.getElementById('studentName');
    const dateInput = document.getElementById('examDate');
    
    nameInput.value = exam.studentName || '';
    dateInput.value = exam.date || '';
    
    // Resetear marcador
    document.getElementById('play-score').style.display = 'none';
    
    // Generar el HTML de las secciones dinámicamente en el papel
    const paper = document.getElementById('active-exam-paper');
    paper.innerHTML = '';
    
    let htmlContent = '';
    let globalInputCounter = 0; // Para el auto-focus ordenado
    
    // 1. Sumas
    if (exam.sums.length > 0) {
        htmlContent += `
            <div class="play-section-title pink">1. ¡A sumar las estrellas! ➕⭐</div>
            <div class="play-instruction">Escribe el resultado de cada suma en las cajitas vacías:</div>
            <div class="math-grid">
        `;
        exam.sums.forEach((op, opIdx) => {
            htmlContent += `
                <div class="math-item-card">
                    <table class="math-table">
                        <tr><td></td>${op.num1.toString().split('').map(d => `<td>${d}</td>`).join('')}</tr>
                        <tr><td class="sign">${op.sign}</td>${op.num2.toString().padStart(op.num1.toString().length, ' ').split('').map(d => `<td>${d === ' ' ? '' : d}</td>`).join('')}</tr>
                        <tr class="line-total"><td></td>${op.num1.toString().split('').map(() => `<td></td>`).join('')}</tr>
                        <tr class="space-total">
                            <td></td>
            `;
            // Inputs correspondientes a la respuesta
            const ansStr = op.answer.toString();
            // Asegurar que haya suficientes celdas para el resultado (a veces las sumas agregan un dígito de acarreo a la izquierda)
            const inputCount = ansStr.length;
            
            // Generar inputs de derecha a izquierda o de izquierda a derecha.
            // Para visualización en tabla, la respuesta debe coincidir con la alineación.
            for (let i = 0; i < inputCount; i++) {
                const targetDigit = ansStr[i];
                htmlContent += `
                    <td>
                        <input type="text" class="digit-input play-input" maxlength="1" data-ans="${targetDigit}" data-index="${globalInputCounter++}" inputmode="numeric" pattern="[0-9]*">
                        <span class="print-digit-line" style="display:none;"></span>
                    </td>
                `;
            }
            
            htmlContent += `
                        </tr>
                    </table>
                </div>
            `;
        });
        htmlContent += `</div>`;
    }
    
    // 2. Restas
    if (exam.subtractions.length > 0) {
        htmlContent += `
            <div class="play-section-title blue">2. ¡Restas divertidas! ➖🎈</div>
            <div class="play-instruction">Resta con mucha atención en cada columna:</div>
            <div class="math-grid">
        `;
        exam.subtractions.forEach((op, opIdx) => {
            htmlContent += `
                <div class="math-item-card">
                    <table class="math-table">
                        <tr><td></td>${op.num1.toString().split('').map(d => `<td>${d}</td>`).join('')}</tr>
                        <tr><td class="sign">${op.sign}</td>${op.num2.toString().padStart(op.num1.toString().length, ' ').split('').map(d => `<td>${d === ' ' ? '' : d}</td>`).join('')}</tr>
                        <tr class="line-total"><td></td>${op.num1.toString().split('').map(() => `<td></td>`).join('')}</tr>
                        <tr class="space-total">
                            <td></td>
            `;
            
            // Para las restas, la longitud de la respuesta máxima es la del minuendo
            const minuendoLen = op.num1.toString().length;
            const ansStr = op.answer.toString().padStart(minuendoLen, '0'); // Rellenar con ceros si es necesario
            
            for (let i = 0; i < minuendoLen; i++) {
                const targetDigit = ansStr[i];
                // Si el dígito es un cero inicial y no es el único dígito, podemos permitir omitirlo o pedirlo
                // Para simplificar, colocamos el dígito exacto requerido
                htmlContent += `
                    <td>
                        <input type="text" class="digit-input play-input" maxlength="1" data-ans="${targetDigit}" data-index="${globalInputCounter++}" inputmode="numeric" pattern="[0-9]*">
                        <span class="print-digit-line" style="display:none;"></span>
                    </td>
                `;
            }
            
            htmlContent += `
                        </tr>
                    </table>
                </div>
            `;
        });
        htmlContent += `</div>`;
    }
    
    // 3. Tablas de multiplicar en línea
    if (exam.inlineMults.length > 0) {
        htmlContent += `
            <div class="play-section-title green">3. ¡Las tablas saltarinas! ✖️🐰</div>
            <div class="play-instruction">Completa rápidamente el resultado:</div>
            <div class="inline-mult-grid">
        `;
        exam.inlineMults.forEach(op => {
            htmlContent += `
                <div class="inline-mult-card">
                    <span>${op.num1} × ${op.num2} =</span>
                    <input type="text" class="play-input" data-ans="${op.answer}" data-index="${globalInputCounter++}" inputmode="numeric" pattern="[0-9]*">
                </div>
            `;
        });
        htmlContent += `</div>`;
    }
    
    // 4. Multiplicaciones grandes
    if (exam.largeMults.length > 0) {
        htmlContent += `
            <div class="play-section-title purple">4. ¡Super Multiplicaciones! 🚀✨</div>
            <div class="play-instruction">Calcula acomodando bien los dígitos en su lugar:</div>
            <div class="math-grid">
        `;
        exam.largeMults.forEach(op => {
            // Ajustar columnas: multiplicando tiene X dígitos, multiplicador tiene 1. El resultado puede tener X o X+1 dígitos.
            // Para visualización alineada, agregamos celdas en blanco a la izquierda del multiplicando
            const ansStr = op.answer.toString();
            const totalCols = ansStr.length; // Columnas requeridas en total
            
            const num1Str = op.num1.toString().padStart(totalCols, ' ');
            const num2Str = op.num2.toString().padStart(totalCols, ' ');
            
            htmlContent += `
                <div class="math-item-card">
                    <table class="math-table">
                        <tr><td></td>${num1Str.split('').map(d => `<td>${d === ' ' ? '' : d}</td>`).join('')}</tr>
                        <tr><td class="sign">${op.sign}</td>${num2Str.split('').map((d, i) => `<td>${i === totalCols - 1 ? d : ''}</td>`).join('')}</tr>
                        <tr class="line-total"><td></td>${ansStr.split('').map(() => `<td></td>`).join('')}</tr>
                        <tr class="space-total">
                            <td></td>
            `;
            
            for (let i = 0; i < totalCols; i++) {
                htmlContent += `
                    <td>
                        <input type="text" class="digit-input play-input" maxlength="1" data-ans="${ansStr[i]}" data-index="${globalInputCounter++}" inputmode="numeric" pattern="[0-9]*">
                        <span class="print-digit-line" style="display:none;"></span>
                    </td>
                `;
            }
            
            htmlContent += `
                        </tr>
                    </table>
                </div>
            `;
        });
        htmlContent += `</div>`;
    }
    
    // 5. Problemas prácticos
    if (exam.problems.length > 0) {
        htmlContent += `
            <div class="play-section-title">5. ¡Problemas de Aventuras! 🧠🐱</div>
            <div class="play-instruction">Lee cada historia, haz tus cuentas dibujando y escribe tu respuesta final:</div>
        `;
        
        exam.problems.forEach((prob, idx) => {
            htmlContent += `
                <div class="play-problem-card">
                    <p>${prob.text}</p>
                    
                    <!-- Pizarra para dibujar -->
                    <div class="draw-area">
                        <div class="draw-header">
                            <span>✏️ Pizarra para dibujar / escribir tus cálculos libres:</span>
                            <button class="btn-secondary" style="font-size:0.75rem; padding:4px 10px; border-radius:4px;" onclick="clearDrawpad(${idx})">Borrar Lienzo</button>
                        </div>
                        <canvas class="draw-canvas" id="play-canvas-${idx}"></canvas>
                        <div class="print-only-draw" style="display:none;"></div>
                    </div>
                    
                    <div class="problem-ans-box">
                        <span>Respuesta:</span>
                        <input type="text" class="play-input" data-ans="${prob.answer}" data-index="${globalInputCounter++}" inputmode="numeric" pattern="[0-9]*">
                        <span>figuritas / bombones / unidades.</span>
                    </div>
                </div>
            `;
        });
    }
    
    // 6. Desafío Opcional
    if (exam.challenge) {
        htmlContent += `
            <div class="play-challenge-card">
                <div class="play-challenge-title">🌟 DESAFÍO EXTRA DE CAMPEONAS (Opcional)</div>
                <div class="play-challenge-box">
                    <span>${exam.challenge.equation} = </span>
                    <input type="text" class="play-input" data-ans="${exam.challenge.answer}" data-index="${globalInputCounter++}" inputmode="numeric" pattern="[0-9]*">
                </div>
            </div>
        `;
    }
    
    // Footer motivacional
    htmlContent += `<div class="play-footer">¡Lo vas a hacer fantástico! ¡A brillar! 🏆✨</div>`;
    
    paper.innerHTML = htmlContent;
    
    // Inicializar pizarras
    setTimeout(() => {
        initPlayCanvas(exam.problems.length);
        setupInputAdvancing();
    }, 100);
}


// --- COMPORTAMIENTO DE ENTRADA Y AVANCE AUTOMÁTICO ---
function setupInputAdvancing() {
    const playInputs = Array.from(document.querySelectorAll('.play-input'));
    
    playInputs.forEach((input) => {
        // Seleccionar texto al enfocar
        input.addEventListener('focus', () => {
            input.select();
        });
        
        // Salto automático si es un dígito individual (clase .digit-input)
        input.addEventListener('input', () => {
            if (input.classList.contains('digit-input') && input.value.length === 1) {
                const currentIdx = parseInt(input.getAttribute('data-index'));
                const nextInput = playInputs.find(inp => parseInt(inp.getAttribute('data-index')) === currentIdx + 1);
                if (nextInput) nextInput.focus();
            }
        });
        
        // Manejar teclas direccionales
        input.addEventListener('keydown', (e) => {
            const currentIdx = parseInt(input.getAttribute('data-index'));
            
            if (e.key === 'ArrowRight' || e.key === 'Enter') {
                e.preventDefault();
                const nextInput = playInputs.find(inp => parseInt(inp.getAttribute('data-index')) === currentIdx + 1);
                if (nextInput) nextInput.focus();
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                const prevInput = playInputs.find(inp => parseInt(inp.getAttribute('data-index')) === currentIdx - 1);
                if (prevInput) prevInput.focus();
            } else if (e.key === 'Backspace' && input.value.length === 0) {
                const prevInput = playInputs.find(inp => parseInt(inp.getAttribute('data-index')) === currentIdx - 1);
                if (prevInput) {
                    prevInput.focus();
                    prevInput.value = '';
                }
            }
        });
    });
}


// --- CONTROL DE DIBUJO EN PIZARRA (CANVAS) ---
function initPlayCanvas(problemsCount) {
    canvasStates = [];
    
    for (let i = 0; i < problemsCount; i++) {
        const canvas = document.getElementById(`play-canvas-${i}`);
        if (!canvas) continue;
        
        const ctx = canvas.getContext('2d');
        canvasStates.push({ canvas, ctx, isDrawing: false });
        
        // Dimensionamiento responsivo del canvas
        resizeSingleCanvas(canvas, ctx);
        
        // Eventos Ratón
        canvas.addEventListener('mousedown', (e) => startDrawingLine(e, i));
        canvas.addEventListener('mousemove', (e) => drawLine(e, i));
        canvas.addEventListener('mouseup', () => stopDrawingLine(i));
        canvas.addEventListener('mouseleave', () => stopDrawingLine(i));
        
        // Eventos Táctiles
        canvas.addEventListener('touchstart', (e) => {
            const touch = e.touches[0];
            startDrawingLine(touch, i, true);
        });
        canvas.addEventListener('touchmove', (e) => {
            const touch = e.touches[0];
            drawLine(touch, i, true);
            e.preventDefault();
        });
        canvas.addEventListener('touchend', () => stopDrawingLine(i));
    }
    
    // Escuchar cambios de tamaño
    window.addEventListener('resize', handleCanvasResizeAll);
}

function resizeSingleCanvas(canvas, ctx) {
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = 110;
    
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#8e44ad'; // Lápiz violeta divertido
}

function handleCanvasResizeAll() {
    canvasStates.forEach((state) => {
        const canvas = state.canvas;
        const temp = document.createElement('canvas');
        temp.width = canvas.width;
        temp.height = canvas.height;
        const tempCtx = temp.getContext('2d');
        tempCtx.drawImage(canvas, 0, 0);
        
        resizeSingleCanvas(canvas, state.ctx);
        state.ctx.drawImage(temp, 0, 0, temp.width, temp.height, 0, 0, canvas.width, canvas.height);
    });
}

function getPos(canvas, evt) {
    const rect = canvas.getBoundingClientRect();
    return {
        x: evt.clientX - rect.left,
        y: evt.clientY - rect.top
    };
}

function startDrawingLine(e, index, isTouch = false) {
    const state = canvasStates[index];
    if (!state) return;
    state.isDrawing = true;
    const pos = getPos(state.canvas, e);
    state.ctx.beginPath();
    state.ctx.moveTo(pos.x, pos.y);
}

function drawLine(e, index, isTouch = false) {
    const state = canvasStates[index];
    if (!state || !state.isDrawing) return;
    const pos = getPos(state.canvas, e);
    state.ctx.lineTo(pos.x, pos.y);
    state.ctx.stroke();
}

function stopDrawingLine(index) {
    const state = canvasStates[index];
    if (state) state.isDrawing = false;
}

function clearDrawpad(index) {
    const state = canvasStates[index];
    if (state) {
        state.ctx.clearRect(0, 0, state.canvas.width, state.canvas.height);
    }
}

function clearAllDrawpads() {
    canvasStates.forEach((s, idx) => clearDrawpad(idx));
}


// --- VERIFICAR Y CORREGIR RESPUESTAS ---
function verifyPlayAnswers() {
    const playInputs = Array.from(document.querySelectorAll('.play-input'));
    let score = 0;
    let total = 0;
    
    // Ignorar desafío opcional si está vacío al calificar
    playInputs.forEach(input => {
        const expected = input.getAttribute('data-ans');
        const val = input.value.trim();
        
        // Es un campo a calificar
        total++;
        
        if (val === '') {
            input.classList.remove('correct', 'incorrect');
        } else if (val === expected) {
            input.classList.remove('incorrect');
            input.classList.add('correct');
            score++;
        } else {
            input.classList.remove('correct');
            input.classList.add('incorrect');
        }
    });
    
    // Mostrar marcador
    const scoreBadge = document.getElementById('play-score');
    const scoreText = document.getElementById('play-score-text');
    scoreText.textContent = `${score} / ${total}`;
    scoreBadge.style.display = 'inline-block';
    
    // Actualizar Estadísticas Generales en caso de calificar
    appState.stats.completedCount++;
    
    if (score === total) {
        appState.stats.perfectCount++;
        appState.stats.starsEarned += 1; // Sumar una estrella
        saveToLocalStorage();
        triggerConfettiBlast();
        
        setTimeout(() => {
            alert('🎉 ¡EXCELENTE TRABAJO CAMPEONA! ⭐ Lograste un puntaje perfecto. ¡Ganaste una estrella! 🏆');
        }, 500);
    } else {
        saveToLocalStorage();
        setTimeout(() => {
            alert(`🔍 ¡Muy bien intentado! Tienes ${total - score} respuestas por corregir. ¡Tú puedes lograrlo, revisa con cuidado! 💪`);
        }, 300);
    }
}

// Confetti Blast
function triggerConfettiBlast() {
    if (typeof confetti === 'function') {
        confetti({
            particleCount: 160,
            spread: 90,
            origin: { y: 0.6 }
        });
        
        // Ráfagas laterales
        setTimeout(() => {
            confetti({
                particleCount: 60,
                angle: 60,
                spread: 60,
                origin: { x: 0 }
            });
        }, 120);
        setTimeout(() => {
            confetti({
                particleCount: 60,
                angle: 120,
                spread: 60,
                origin: { x: 1 }
            });
        }, 180);
    }
}


// --- RESETEAR FICHA ---
function resetPlayExam() {
    if (confirm('¿Quieres borrar las respuestas para volver a empezar esta misma prueba?')) {
        document.querySelectorAll('.play-input').forEach(input => {
            input.value = '';
            input.classList.remove('correct', 'incorrect');
        });
        clearAllDrawpads();
        document.getElementById('play-score').style.display = 'none';
    }
}


// --- ELIMINAR EXAMEN ---
function deleteExam(examId) {
    if (confirm('¿Seguro de que quieres eliminar esta ficha? No la podrás recuperar.')) {
        appState.savedExams = appState.savedExams.filter(e => e.id !== examId);
        saveToLocalStorage();
        renderDashboard();
    }
}


// --- MODO IMPRESIÓN ---
function printActiveExam() {
    // Sincronizar el nombre del alumno escrito antes de imprimir
    if (appState.activeExam) {
        const nameInput = document.getElementById('studentName');
        if (nameInput) appState.activeExam.studentName = nameInput.value;
    }
    window.print();
}

function printExamDirectly(examId) {
    // Cargar en el reproductor primero
    const exam = appState.savedExams.find(e => e.id === examId);
    if (exam) {
        loadExamIntoPlayer(exam);
        // Pequeño timeout para asegurar que el DOM se renderice antes de gatillar print
        setTimeout(() => {
            window.print();
        }, 300);
    }
}
