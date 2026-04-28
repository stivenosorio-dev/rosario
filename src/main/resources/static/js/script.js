document.addEventListener("DOMContentLoaded", () => {
    console.log("Rosario Interactivo Inicializado - Integración con Backend");

    const rosaryContainer = document.getElementById("visual-rosary");
    const pasoTitulo = document.getElementById("paso-titulo");
    const pasoTexto = document.getElementById("paso-texto");
    const misterioDia = document.getElementById("misterio-dia");
    const btnNext = document.getElementById("btn-next");
    const btnPrev = document.getElementById("btn-prev");
    const modoPrincipianteCheckbox = document.getElementById("modo-principiante");
    const toggleVoz = document.getElementById("toggle-voz");
    const toggleMusica = document.getElementById("toggle-musica");

    // Estado global de la aplicación
    const CACHE_KEY = 'rosario_progreso_v1';
    let misteriosTotales = []; // lista plana de todos los pasos
    let pasoActualIndex = 0;

    // ====================================================================
    // MOTOR DE MÚSICA AMBIENTAL GENERATIVA PREMIUM (Web Audio API)
    // Armonía Cmaj9 con reverb, campanas tibetanas, pad coral y brisa
    // ====================================================================
    let audioCtx = null;
    let ambientNodes = [];
    let ambientIntervals = [];
    let musicaActiva = false;

    function crearMusicaAmbiental() {
        if (audioCtx) return;

        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const t = audioCtx.currentTime;

        // ── MASTER BUS: Volumen + Reverb ──────────────────────────
        const masterGain = audioCtx.createGain();
        masterGain.gain.setValueAtTime(0, t);
        masterGain.gain.linearRampToValueAtTime(0.22, t + 6); // Fade in lento y suave (6s)

        // Simular reverb con delay feedback (sin archivo externo)
        const reverbDelay = audioCtx.createDelay(1.0);
        reverbDelay.delayTime.setValueAtTime(0.35, t);
        const reverbFeedback = audioCtx.createGain();
        reverbFeedback.gain.setValueAtTime(0.3, t);
        const reverbFilter = audioCtx.createBiquadFilter();
        reverbFilter.type = 'lowpass';
        reverbFilter.frequency.setValueAtTime(2500, t);

        // Dry + Wet mix
        const dryGain = audioCtx.createGain();
        dryGain.gain.setValueAtTime(0.7, t);
        const wetGain = audioCtx.createGain();
        wetGain.gain.setValueAtTime(0.3, t);

        // Routing: masterGain -> dry -> destination
        //          masterGain -> delay -> filter -> wet -> destination
        //                        delay -> feedback -> delay (loop)
        masterGain.connect(dryGain);
        dryGain.connect(audioCtx.destination);

        masterGain.connect(reverbDelay);
        reverbDelay.connect(reverbFilter);
        reverbFilter.connect(wetGain);
        wetGain.connect(audioCtx.destination);
        reverbDelay.connect(reverbFeedback);
        reverbFeedback.connect(reverbDelay);

        ambientNodes.push(masterGain, reverbDelay, reverbFeedback, reverbFilter, dryGain, wetGain);

        // ── CAPA 1: PAD CORAL (acorde Cmaj9 con detuning orgánico) ────
        // Voces: C2, G2, E3, B3, D4 — acorde Cmaj9 abierto, sonido celestial puro
        const padVoices = [
            { freq: 65.41, gain: 0.12, detune: 0.08 },  // C2 - fundamento profundo
            { freq: 98.00, gain: 0.09, detune: 0.10 },  // G2 - quinta perfecta
            { freq: 164.81, gain: 0.07, detune: 0.12 },  // E3 - tercera mayor (calidez)
            { freq: 246.94, gain: 0.05, detune: 0.06 },  // B3 - séptima mayor (brillo angelical)
            { freq: 293.66, gain: 0.04, detune: 0.14 },  // D4 - novena (apertura celestial)
        ];

        padVoices.forEach(voice => {
            // Cada voz tiene 2 osciladores ligeramente desafinados (chorus natural)
            for (let d = -1; d <= 1; d += 2) {
                const osc = audioCtx.createOscillator();
                const oscGain = audioCtx.createGain();
                const filter = audioCtx.createBiquadFilter();

                osc.type = 'sine';
                osc.frequency.setValueAtTime(voice.freq + (d * voice.detune), t);
                oscGain.gain.setValueAtTime(voice.gain * 0.5, t);

                // Filtro pasa-bajos cálido para limpiar armónicos duros
                filter.type = 'lowpass';
                filter.frequency.setValueAtTime(voice.freq * 6, t);
                filter.Q.setValueAtTime(0.5, t);

                // LFO ultra-lento para movimiento orgánico (0.03-0.08 Hz = ~15-30 seg ciclo)
                const lfo = audioCtx.createOscillator();
                const lfoGain = audioCtx.createGain();
                lfo.type = 'sine';
                lfo.frequency.setValueAtTime(0.03 + Math.random() * 0.05, t);
                lfoGain.gain.setValueAtTime(voice.freq * 0.003, t); // detuning < 0.3% = imperceptible pero vivo
                lfo.connect(lfoGain);
                lfoGain.connect(osc.frequency);
                lfo.start(t);

                // LFO de volumen (tremolo suave) para efecto "respiración"
                const tremoloLfo = audioCtx.createOscillator();
                const tremoloGain = audioCtx.createGain();
                tremoloLfo.type = 'sine';
                tremoloLfo.frequency.setValueAtTime(0.06 + Math.random() * 0.04, t); // ~10-20 seg ciclo
                tremoloGain.gain.setValueAtTime(voice.gain * 0.15, t);
                tremoloLfo.connect(tremoloGain);
                tremoloGain.connect(oscGain.gain);
                tremoloLfo.start(t);

                osc.connect(filter);
                filter.connect(oscGain);
                oscGain.connect(masterGain);
                osc.start(t);

                ambientNodes.push(osc, oscGain, filter, lfo, lfoGain, tremoloLfo, tremoloGain);
            }
        });

        // ── CAPA 2: CAMPANAS TIBETANAS (tonos cristalinos que emergen y se desvanecen) ──
        function tocarCampana() {
            if (!audioCtx || audioCtx.state === 'closed') return;
            const now = audioCtx.currentTime;

            // Notas pentatónicas en octava alta para pureza: C5, E5, G5, B5, D6
            const notasCampana = [523.25, 659.25, 783.99, 987.77, 1174.66];
            const nota = notasCampana[Math.floor(Math.random() * notasCampana.length)];

            const bellOsc = audioCtx.createOscillator();
            const bellOsc2 = audioCtx.createOscillator();
            const bellGain = audioCtx.createGain();
            const bellFilter = audioCtx.createBiquadFilter();

            // Oscilador principal (sine puro) + armónico sutil (x2.5 = timbre de campana)
            bellOsc.type = 'sine';
            bellOsc.frequency.setValueAtTime(nota, now);
            bellOsc2.type = 'sine';
            bellOsc2.frequency.setValueAtTime(nota * 2.5, now); // parcial inarmónico = carácter metálico

            // Envolvente ADSR: ataque suave, decay largo, release celestial
            bellGain.gain.setValueAtTime(0, now);
            bellGain.gain.linearRampToValueAtTime(0.025, now + 1.5);   // Attack: 1.5s
            bellGain.gain.linearRampToValueAtTime(0.015, now + 4);     // Sustain suave
            bellGain.gain.exponentialRampToValueAtTime(0.001, now + 10); // Release: 10s fade

            // Filtro para suavidad
            bellFilter.type = 'lowpass';
            bellFilter.frequency.setValueAtTime(3000, now);
            bellFilter.frequency.exponentialRampToValueAtTime(800, now + 8);

            bellOsc.connect(bellGain);
            bellOsc2.connect(bellGain);
            bellGain.connect(bellFilter);
            bellFilter.connect(masterGain);

            bellOsc.start(now);
            bellOsc2.start(now);
            bellOsc.stop(now + 12);
            bellOsc2.stop(now + 12);
        }

        // Tocar una campana cada 8-15 segundos
        tocarCampana();
        const campanaInterval = setInterval(() => {
            if (!musicaActiva) return;
            tocarCampana();
        }, 8000 + Math.random() * 7000);
        ambientIntervals.push(campanaInterval);

        // ── CAPA 3: BRISA ATMOSFÉRICA (ruido rosa filtrado con respiración) ──
        const bufferSize = audioCtx.sampleRate * 4;
        const noiseBuffer = audioCtx.createBuffer(2, bufferSize, audioCtx.sampleRate);

        // Generar ruido rosa (más cálido que blanco)
        for (let channel = 0; channel < 2; channel++) {
            const data = noiseBuffer.getChannelData(channel);
            let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
            for (let i = 0; i < bufferSize; i++) {
                const white = Math.random() * 2 - 1;
                b0 = 0.99886 * b0 + white * 0.0555179;
                b1 = 0.99332 * b1 + white * 0.0750759;
                b2 = 0.96900 * b2 + white * 0.1538520;
                b3 = 0.86650 * b3 + white * 0.3104856;
                b4 = 0.55000 * b4 + white * 0.5329522;
                b5 = -0.7616 * b5 - white * 0.0168980;
                data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
                b6 = white * 0.115926;
            }
        }

        const noiseSource = audioCtx.createBufferSource();
        noiseSource.buffer = noiseBuffer;
        noiseSource.loop = true;

        // Filtro pasa-banda estrecho para "brisa" = solo frecuencias 200-600Hz
        const noiseBand = audioCtx.createBiquadFilter();
        noiseBand.type = 'bandpass';
        noiseBand.frequency.setValueAtTime(350, t);
        noiseBand.Q.setValueAtTime(0.8, t);

        const noiseGain = audioCtx.createGain();
        noiseGain.gain.setValueAtTime(0.015, t);

        // LFO para que la brisa "respire"
        const brisaLfo = audioCtx.createOscillator();
        const brisaLfoGain = audioCtx.createGain();
        brisaLfo.type = 'sine';
        brisaLfo.frequency.setValueAtTime(0.1, t); // 10 seg ciclo
        brisaLfoGain.gain.setValueAtTime(150, t);
        brisaLfo.connect(brisaLfoGain);
        brisaLfoGain.connect(noiseBand.frequency);
        brisaLfo.start(t);

        noiseSource.connect(noiseBand);
        noiseBand.connect(noiseGain);
        noiseGain.connect(masterGain);
        noiseSource.start(t);

        ambientNodes.push(noiseSource, noiseBand, noiseGain, brisaLfo, brisaLfoGain);

        // ── CAPA 4: SUB-BASS OCEÁNICO (onda profunda casi subliminal) ──
        const subOsc = audioCtx.createOscillator();
        const subGain = audioCtx.createGain();
        const subFilter = audioCtx.createBiquadFilter();
        subOsc.type = 'sine';
        subOsc.frequency.setValueAtTime(32.70, t); // C1 — se siente más que se oye
        subGain.gain.setValueAtTime(0.06, t);
        subFilter.type = 'lowpass';
        subFilter.frequency.setValueAtTime(60, t);

        const subLfo = audioCtx.createOscillator();
        const subLfoGain = audioCtx.createGain();
        subLfo.type = 'sine';
        subLfo.frequency.setValueAtTime(0.04, t); // ciclo de ~25 seg
        subLfoGain.gain.setValueAtTime(0.02, t);
        subLfo.connect(subLfoGain);
        subLfoGain.connect(subGain.gain);
        subLfo.start(t);

        subOsc.connect(subFilter);
        subFilter.connect(subGain);
        subGain.connect(masterGain);
        subOsc.start(t);

        ambientNodes.push(subOsc, subGain, subFilter, subLfo, subLfoGain);

        musicaActiva = true;
        console.log("🎵 Música ambiental celestial premium iniciada");
    }

    function detenerMusicaAmbiental() {
        if (!audioCtx) return;

        // Fade out largo y elegante (2 segundos)
        const masterGain = ambientNodes[0];
        if (masterGain && masterGain.gain) {
            masterGain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 2);
        }

        // Limpiar intervalos de campanas
        ambientIntervals.forEach(id => clearInterval(id));
        ambientIntervals = [];

        setTimeout(() => {
            ambientNodes.forEach(node => {
                try { if (node.stop) node.stop(); } catch (e) { }
                try { node.disconnect(); } catch (e) { }
            });
            audioCtx.close();
            audioCtx = null;
            ambientNodes = [];
            musicaActiva = false;
            console.log("🔇 Música ambiental detenida");
        }, 2200);
    }

    // ====================================================================
    // CARGA DE DATOS DEL BACKEND
    // ====================================================================
    async function cargarRosarioDelDia() {
        try {
            pasoTitulo.textContent = "Conectando...";
            pasoTexto.textContent = "Obteniendo los misterios del día...";

            const response = await fetch('/api/rosario/dia');

            if (!response.ok) {
                throw new Error("No pudimos conectar con el servidor.");
            }

            const data = await response.json();

            // Configuramos Cabecera
            misterioDia.textContent = `Misterios ${data.tipoMisterio}`;

            // Aplanamos la estructura de datos a un solo 'timeline' de pasos
            procesarDatos(data);
            renderizarCuentas();

            // Restaurar progreso desde localStorage si es del mismo día
            const hoy = new Date().toDateString();
            const cache = JSON.parse(localStorage.getItem(CACHE_KEY));
            if (cache && cache.fecha === hoy && cache.index < misteriosTotales.length) {
                pasoActualIndex = cache.index;
            } else {
                pasoActualIndex = 0;
            }

            actualizarUI();

        } catch (error) {
            console.error("Error al cargar el rosario:", error);
            pasoTitulo.textContent = "Error de conexión";
            pasoTexto.textContent = "Asegúrate de que el servidor Spring Boot está en ejecución (Puerto 8080).";
        }
    }

    function procesarDatos(data) {
        misteriosTotales = [];
        let idCounter = 0;

        // 1. Pasos iniciales de la camándula provistos por el Backend
        data.pasosIniciales.forEach(paso => {
            misteriosTotales.push({ ...paso, idCuentaGlobal: idCounter++ });
        });

        // 2. Añadimos los misterios iterativamente de las decenas
        data.misterios.forEach((misterio, mIndex) => {
            // Anuncio del misterio con su imagen representativa
            misteriosTotales.push({
                titulo: misterio.nombre,
                texto: "Meditemos en este misterio...",
                tipoCuenta: "intro",
                imagenUrl: misterio.imagenUrl
            });

            misterio.pasos.forEach(paso => {
                misteriosTotales.push({ ...paso, idCuentaGlobal: idCounter++ });
            });
        });

        // 4. Cierre
        misteriosTotales.push({ titulo: "La Salve", texto: "Dios te salve, Reina y Madre de misericordia...", tipoCuenta: "fin", idCuentaGlobal: idCounter });
    }

    function renderizarCuentas() {
        rosaryContainer.innerHTML = '';

        // Renderizamos las cuentas. Saltamos 'intro' y 'gloria'
        misteriosTotales.filter(p => p.idCuentaGlobal !== undefined && p.tipoCuenta !== 'intro' && p.tipoCuenta !== 'gloria').forEach(paso => {
            const beadDiv = document.createElement("div");

            if (paso.tipoCuenta === 'cross') beadDiv.className = 'bead cross';
            else if (paso.tipoCuenta === 'padrenuestro') beadDiv.className = 'bead our-father';
            else beadDiv.className = 'bead'; // avemaria o cuenta final

            beadDiv.dataset.id = paso.idCuentaGlobal;
            rosaryContainer.appendChild(beadDiv);
        });
    }

    // ====================================================================
    // SISTEMA DE CROSSFADE DE IMÁGENES DE FONDO
    // ====================================================================
    const bgImagenA = document.getElementById("bg-imagen-a");
    const bgImagenB = document.getElementById("bg-imagen-b");
    let imagenActualUrl = null;
    let usandoCapaA = true; // alternamos entre A y B para crossfade

    function cambiarImagenFondo(nuevaUrl, esInicial = false) {
        if (!nuevaUrl || nuevaUrl === imagenActualUrl) return;
        imagenActualUrl = nuevaUrl;

        // Determinar cuál capa está en el foro y cuál entra
        const capaEntrante = usandoCapaA ? bgImagenB : bgImagenA;
        const capaSaliente = usandoCapaA ? bgImagenA : bgImagenB;

        // Pre-cargar la imagen antes de hacer el crossfade
        capaEntrante.onload = () => {
            if (esInicial) {
                // Aplicar clase especial para la transición celestial de inicio
                capaEntrante.classList.add('celestial-reveal');
                setTimeout(() => capaEntrante.classList.remove('celestial-reveal'), 5000);
            }
            capaEntrante.classList.add('active');
            capaSaliente.classList.remove('active');
        };
        capaEntrante.onerror = () => console.log("Imagen no encontrada:", nuevaUrl);
        capaEntrante.src = nuevaUrl;

        usandoCapaA = !usandoCapaA;
    }

    function actualizarUI() {
        if (!misteriosTotales.length) return;
        const paso = misteriosTotales[pasoActualIndex];

        // --- 1. Sincronizar cuentas visuales ---
        document.querySelectorAll('.bead').forEach(b => b.classList.remove('active'));
        if (paso.idCuentaGlobal !== undefined && paso.idCuentaGlobal >= 0) {
            const activeBead = document.querySelector(`.bead[data-id="${paso.idCuentaGlobal}"]`);
            if (activeBead) {
                activeBead.classList.add('active');
            }
        }

        // --- 2. Sincronizar Texto (Modo Principiante) ---
        pasoTitulo.textContent = paso.titulo;

        if (modoPrincipianteCheckbox.checked) {
            pasoTexto.innerHTML = paso.texto.replace(/\n/g, '<br/>');
        } else {
            pasoTexto.innerHTML = paso.tipoCuenta === "intro" ? paso.texto : "<i>Rezar en silencio...</i>";
        }

        // --- 3. Sincronizar Botones ---
        btnPrev.disabled = pasoActualIndex === 0;

        if (pasoActualIndex === 0) {
            btnNext.textContent = "Comenzar";
        } else if (pasoActualIndex === misteriosTotales.length - 1) {
            btnNext.textContent = "Finalizar";
        } else {
            btnNext.textContent = "Siguiente";
        }

        // --- 4. Sincronizar ProgressBar ---
        const progressBar = document.getElementById("progress-bar");
        if (progressBar && misteriosTotales.length > 1) {
            const percentage = (pasoActualIndex / (misteriosTotales.length - 1)) * 100;
            progressBar.style.width = `${percentage}%`;
        }

        // --- 5. Imagen de Fondo (crossfade al cambiar de misterio) ---
        const imagenMostrar = paso.imagenUrl || '/img/rosario_principal.png';
        const esInicioAbsoluto = (pasoActualIndex === 0 && !imagenActualUrl); // Primera imagen al cargar

        if (imagenMostrar) {
            cambiarImagenFondo(imagenMostrar, esInicioAbsoluto);
        }

        // --- 6. Persistencia en LocalStorage ---
        localStorage.setItem(CACHE_KEY, JSON.stringify({
            index: pasoActualIndex,
            fecha: new Date().toDateString()
        }));

        // --- 7. Asistente de Voz (TTS) ---
        // Solo leer si el toggle está activo Y no estamos en el paso inicial "Comenzar"
        if (toggleVoz.checked && (pasoActualIndex > 0 || btnNext.textContent !== "Comenzar")) {
            const textoALeer = paso.titulo + ". " + paso.texto;
            hablarTexto(textoALeer);
        }
    }

    // ====================================================================
    // TEXT-TO-SPEECH EN ESPAÑOL
    // ====================================================================
    let vozEspanolCargada = null;

    // Pre-cargar las voces (en Chrome se cargan de forma asíncrona)
    function cargarVoces() {
        const voces = window.speechSynthesis.getVoices();
        if (voces.length > 0) {
            // Prioridad: Microsoft > Google > cualquier voz es-*
            vozEspanolCargada = voces.find(v => v.lang.startsWith('es') && v.name.includes('Microsoft'))
                || voces.find(v => v.lang.startsWith('es') && v.name.includes('Google'))
                || voces.find(v => v.lang.startsWith('es'));
            if (vozEspanolCargada) {
                console.log("🗣️ Voz española seleccionada:", vozEspanolCargada.name);
            }
        }
    }

    // Chrome dispara este evento cuando las voces están listas
    window.speechSynthesis.onvoiceschanged = cargarVoces;
    cargarVoces(); // Intentar de inmediato también (Firefox las tiene ya)

    function hablarTexto(texto) {
        window.speechSynthesis.cancel(); // Detiene audios previos
        if (!toggleVoz.checked || !texto) return;

        // Eliminar tags HTML para evitar lectura literal de "<br/>"
        let limpieza = texto.replace(/<[^>]*>?/gm, '');

        let sintesis = new SpeechSynthesisUtterance(limpieza);
        sintesis.lang = 'es-ES';
        sintesis.rate = 0.85;
        sintesis.pitch = 0.95;

        if (vozEspanolCargada) {
            sintesis.voice = vozEspanolCargada;
        }

        window.speechSynthesis.speak(sintesis);
    }

    // ====================================================================
    // LISTENERS DE NAVEGACIÓN
    // ====================================================================
    btnNext.addEventListener('click', () => {
        // Al primer clic del usuario, arrancamos la música ambiental (respeta Autoplay Policy)
        if (toggleMusica.checked && !musicaActiva) {
            crearMusicaAmbiental();
        }

        if (pasoActualIndex === misteriosTotales.length - 1) {
            mostrarPantallaFinal();
            return;
        }

        // Cancelar voz ANTES de cambiar de paso para evitar desfase
        window.speechSynthesis.cancel();

        const glassPanel = document.getElementById("oracion-panel");
        glassPanel.classList.add('fade-out');

        setTimeout(() => {
            pasoActualIndex++;
            actualizarUI();
            glassPanel.classList.remove('fade-out');
        }, 300);
    });

    btnPrev.addEventListener('click', () => {
        if (pasoActualIndex === 0) return;

        // Cancelar voz ANTES de cambiar de paso para evitar desfase
        window.speechSynthesis.cancel();

        const glassPanel = document.getElementById("oracion-panel");
        glassPanel.classList.add('fade-out');

        setTimeout(() => {
            pasoActualIndex--;
            actualizarUI();
            glassPanel.classList.remove('fade-out');
        }, 300);
    });

    modoPrincipianteCheckbox.addEventListener('change', actualizarUI);

    toggleMusica.addEventListener('change', (e) => {
        if (e.target.checked) {
            crearMusicaAmbiental();
        } else {
            detenerMusicaAmbiental();
        }
    });

    toggleVoz.addEventListener('change', (e) => {
        // Siempre cancelar primero para limpiar la cola interna
        window.speechSynthesis.cancel();
        // Si se reactiva, leer el paso ACTUAL visible en pantalla
        if (e.target.checked && misteriosTotales.length > 0) {
            const paso = misteriosTotales[pasoActualIndex];
            hablarTexto(paso.titulo + ". " + paso.texto);
        }
    });

    // ====================================================================
    // BOTÓN REINICIAR SESIÓN (Sprint 8)
    // ====================================================================
    function reiniciarRosario() {
        window.speechSynthesis.cancel();
        pasoActualIndex = 0;
        localStorage.removeItem(CACHE_KEY);
        
        // Restaurar contenedores en caso de que terminara
        const appContainer = document.querySelector('.app-container');
        if (appContainer) appContainer.classList.remove('hidden-fade');
        const modalCelebracion = document.getElementById("modal-celebracion");
        if (modalCelebracion && modalCelebracion.open) modalCelebracion.close();
        document.querySelector('.controls').style.display = 'flex'; // Restaurar botones navigation
        
        actualizarUI();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    const btnReiniciar = document.getElementById('btn-reiniciar');
    if (btnReiniciar) {
        btnReiniciar.addEventListener('click', reiniciarRosario);
    }
    
    const btnVolverInicio = document.getElementById('btn-volver-inicio');
    if (btnVolverInicio) {
        btnVolverInicio.addEventListener('click', reiniciarRosario);
    }

    // ====================================================================
    // SISTEMA DE TEMAS (Sprint 9)
    // ====================================================================
    const TEMA_KEY = 'rosario_tema';
    const selectorTema = document.getElementById('selector-tema');

    function aplicarTema(nombreTema) {
        document.documentElement.setAttribute('data-theme', nombreTema);
        localStorage.setItem(TEMA_KEY, nombreTema);
        if (selectorTema) selectorTema.value = nombreTema;
    }

    // Cargar tema guardado o usar default
    const temaGuardado = localStorage.getItem(TEMA_KEY) || 'noche-celestial';
    aplicarTema(temaGuardado);

    if (selectorTema) {
        selectorTema.addEventListener('change', (e) => {
            aplicarTema(e.target.value);
        });
    }
    // ====================================================================
    // MENÚ DE AJUSTES MÓVIL (⚙ toggle)
    // ====================================================================
    const settingsToggle = document.getElementById('settings-toggle');
    const topBarControls = document.getElementById('top-bar-controls');
    const topBar = document.querySelector('.top-bar');

    if (settingsToggle && topBarControls) {
        settingsToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            topBarControls.classList.toggle('open');
            topBar.classList.toggle('menu-open');
        });

        // Cerrar al tocar fuera del menú
        document.addEventListener('click', (e) => {
            if (!topBar.contains(e.target)) {
                topBarControls.classList.remove('open');
                topBar.classList.remove('menu-open');
            }
        });
    }

    // ====================================================================
    // SISTEMA DE CIERRE Y DONACIONES
    // ====================================================================
    function mostrarPantallaFinal() {
        // 1. Desvanecer la Interfaz Principal Elegantemente
        const appContainer = document.querySelector('.app-container');
        if (appContainer) appContainer.classList.add('hidden-fade');
        
        // 2. Desatar las Palomas (Animación de Partículas)
        crearEfectoPalomas();
        
        // 3. Revelar el Modal Céntrico
        const modalCelebracion = document.getElementById("modal-celebracion");
        if (modalCelebracion) {
            setTimeout(() => {
                modalCelebracion.showModal();
            }, 800);
        }
    }

    function crearEfectoPalomas() {
        const container = document.getElementById("particle-container");
        if (!container) return;
        
        container.innerHTML = ''; 
        const cantPalomas = 15; // Enjambre de palomas
        
        for (let i = 0; i < cantPalomas; i++) {
            const dove = document.createElement("div");
            dove.className = "particle-dove";
            dove.innerText = "🕊️";
            
            // Aleatorizar su vuelo hacia los márgenes de la pantalla
            const tx = (Math.random() - 0.5) * 160 + "vw"; 
            const ty = (Math.random() - 0.5) * 160 + "vh";
            const scale = 1 + Math.random() * 2.5; 
            const rot = (Math.random() - 0.5) * 120 + "deg"; 
            const duration = 2.5 + Math.random() * 2 + "s"; 
            
            dove.style.setProperty('--tx', tx);
            dove.style.setProperty('--ty', ty);
            dove.style.setProperty('--scale', scale);
            dove.style.setProperty('--rot', rot);
            dove.style.setProperty('--duration', duration);
            
            container.appendChild(dove);
            
            // Limpiar del log para ahorrar memoria despues del vuelo
            setTimeout(() => {
                if (dove.parentNode) dove.parentNode.removeChild(dove);
            }, 5500);
        }
    }

    const modalDonaciones = document.getElementById("modal-donaciones");
    const btnDonarTop = document.getElementById("btn-donar-top");
    const cerrarModal = document.getElementById("cerrar-modal");
    const btnDonarCelebracion = document.getElementById("btn-donar-desde-celebracion");

    if (btnDonarCelebracion && modalDonaciones) {
        btnDonarCelebracion.addEventListener("click", () => {
            modalDonaciones.showModal();
        });
    }

    if (btnDonarTop && modalDonaciones) {
        btnDonarTop.addEventListener("click", () => {
            modalDonaciones.showModal();
        });
    }

    if (cerrarModal && modalDonaciones) {
        cerrarModal.addEventListener("click", () => {
            modalDonaciones.close();
        });
    }
    
    // Nequi Logic (Nested Modal & Copy)
    const btnToggleNequi = document.getElementById("btn-toggle-nequi");
    const modalNequi = document.getElementById("modal-nequi");
    const cerrarModalNequi = document.getElementById("cerrar-modal-nequi");
    const btnCopyNequi = document.getElementById("btn-copy-nequi");
    
    if (btnToggleNequi && modalNequi) {
        btnToggleNequi.addEventListener("click", () => {
            // Abrimos el modal encima, se apilan naturalmente en HTML
            modalNequi.showModal();
        });
    }

    if (cerrarModalNequi && modalNequi) {
        cerrarModalNequi.addEventListener("click", () => {
            modalNequi.close();
        });
    }
    
    if (btnCopyNequi) {
        btnCopyNequi.addEventListener("click", () => {
            navigator.clipboard.writeText("3132887965").then(() => {
                const textOriginal = btnCopyNequi.innerHTML;
                btnCopyNequi.innerHTML = "✅ Copiado";
                setTimeout(() => {
                    btnCopyNequi.innerHTML = textOriginal;
                }, 2000);
            });
        });
    }

    // Iniciar fetching
    cargarRosarioDelDia();
});

