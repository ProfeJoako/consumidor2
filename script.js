
// =============================================
// EL PROFE ENMASCARADO: LA ÚLTIMA CAÍDA
// AI FOUNDRY | GAME DEVELOPMENT LAB
// =============================================


// 1. CONECTAMOS JAVASCRIPT CON HTML
// Chicos, recuperamos los elementos de nuestra
// página mediante sus identificadores (ID).

const canvas = document.getElementById("juego");
const ctx = canvas.getContext("2d");

const pantalla = document.getElementById("pantalla");
const mensaje = document.getElementById("mensaje");
const descripcion = document.getElementById("descripcion");

const botonIniciar = document.getElementById("iniciar");
const botonAtacar = document.getElementById("atacar");
const botonEspecial = document.getElementById("especial");
const botonSonido = document.getElementById("sonido");


// 2. CARGAMOS LAS IMÁGENES
// Creamos una función para reutilizar las imágenes
// que generamos con inteligencia artificial.

function cargarImagen(nombre) {
    const imagen = new Image();
    imagen.src = "img/" + nombre + ".png";
    return imagen;
}

const imagenes = {
    profe: cargarImagen("profe"),
    rudo: cargarImagen("rudo"),
    fantasma: cargarImagen("fantasma"),
    destructor: cargarImagen("destructor"),
    mascara: cargarImagen("mascara"),
    cafe: cargarImagen("cafe"),
    golpe: cargarImagen("golpe"),
    poder: cargarImagen("poder")
};


// 3. CARGAMOS LOS EFECTOS SONOROS
// Utilizamos los archivos MP3 de nuestra carpeta.

const sonidos = {};

["cafe", "campana", "dano", "golpe", "moneda", "poder"]
.forEach(nombre => {
    sonidos[nombre] = new Audio("audio/" + nombre + ".mp3");
    sonidos[nombre].volume = 0.5;
});

let sonidoActivo = true;

function reproducirSonido(nombre) {

    if (!sonidoActivo || !sonidos[nombre]) return;

    sonidos[nombre].currentTime = 0;

    sonidos[nombre].play().catch(() => {});
}


// 4. GENERAMOS MÚSICA CON JAVASCRIPT
// Chicos, Web Audio nos permite crear sonidos
// directamente desde el navegador, sin pagar
// ni utilizar plataformas externas.

let audioContext;
let intervaloMusica;
let notaActual = 0;

function prepararAudio() {

    const Audio = window.AudioContext ||
                  window.webkitAudioContext;

    if (!Audio) return;

    if (!audioContext) {
        audioContext = new Audio();
    }

    if (audioContext.state === "suspended") {
        audioContext.resume().catch(() => {});
    }
}

function tocarNota(frecuencia, duracion, retraso = 0,
                   volumen = 0.04, tipo = "triangle") {

    if (!sonidoActivo || !audioContext) return;

    const oscilador = audioContext.createOscillator();
    const ganancia = audioContext.createGain();

    const inicio = audioContext.currentTime + retraso;

    oscilador.type = tipo;
    oscilador.frequency.value = frecuencia;

    ganancia.gain.setValueAtTime(volumen, inicio);

    ganancia.gain.exponentialRampToValueAtTime(
        0.001, inicio + duracion
    );

    oscilador.connect(ganancia);
    ganancia.connect(audioContext.destination);

    oscilador.start(inicio);
    oscilador.stop(inicio + duracion);
}


// Nuestra melodía original estilo arcade.

const melodia = [
    440, 523, 659, 523,
    587, 698, 880, 698,
    659, 587, 523, 440,
    392, 440, 523, 330
];

function iniciarMusica() {

    detenerMusica();
    notaActual = 0;

    if (!sonidoActivo) return;

    intervaloMusica = setInterval(() => {

        tocarNota(
            melodia[notaActual % melodia.length],
            0.18,
            0,
            0.025,
            "triangle"
        );

        // Agregamos una nota grave para acompañar.

        if (notaActual % 4 === 0) {
            tocarNota(110, 0.18, 0, 0.025, "square");
        }

        notaActual++;

    }, 207);
}

function detenerMusica() {
    clearInterval(intervaloMusica);
}


// Sonido de victoria generado mediante código.

function sonidoVictoria() {

    [523, 659, 784, 1047].forEach((nota, i) => {
        tocarNota(nota, 0.4, i * 0.18, 0.08);
    });
}


// Sonido de derrota generado mediante código.

function sonidoDerrota() {

    [392, 330, 262, 196].forEach((nota, i) => {
        tocarNota(nota, 0.4, i * 0.25, 0.08);
    });
}


// 5. VARIABLES DEL VIDEOJUEGO
// Estas variables almacenan el estado de la partida.

let jugando = false;

let vidas = 3;
let puntos = 0;
let tiempo = 60;
let oleada = 1;
let mascaras = 0;

let transcurrido = 0;

let enemigos = [];
let objetos = [];
let efectos = [];

let teclas = {};

let ultimoTiempo = 0;
let ultimoEnemigo = 0;
let ultimaMascara = 0;
let ultimoCafe = 0;


// 6. CREAMOS AL PROTAGONISTA
// Las coordenadas X y Y indican su posición.

const jugador = {
    x: 480,
    y: 300,
    tamano: 85,
    velocidad: 230,
    direccion: 1,
    invulnerable: 0,
    esperaAtaque: 0
};


// Límites del cuadrilátero.
// Evitan que los personajes salgan de la arena.

const limites = {
    izquierda: 235,
    derecha: 725,
    arriba: 200,
    abajo: 365
};


// 7. FUNCIONES AUXILIARES
// Nos ayudan a evitar repetir instrucciones.

function aleatorio(min, max) {
    return Math.random() * (max - min) + min;
}

function distancia(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
}

function limitar(valor, min, max) {
    return Math.max(min, Math.min(max, valor));
}


// 8. ACTUALIZAMOS EL MARCADOR
// Modificamos directamente el contenido del HTML.

function actualizarMarcador() {

    document.getElementById("vidas").textContent =
        "❤️".repeat(vidas) + "🖤".repeat(3 - vidas);

    document.getElementById("tiempo").textContent =
        tiempo;

    document.getElementById("puntos").textContent =
        puntos;

    document.getElementById("oleada").textContent =
        oleada + " / 3";

    document.getElementById("mascaras").textContent =
        mascaras + " / 5";

    botonEspecial.disabled = mascaras < 5;

    botonEspecial.style.opacity =
        mascaras >= 5 ? "1" : "0.5";
}


// 9. INICIAMOS UNA PARTIDA
// Reiniciamos todas las variables del videojuego.

function iniciarJuego() {

    if (jugando) return;

    prepararAudio();

    jugando = true;

    vidas = 3;
    puntos = 0;
    tiempo = 60;
    oleada = 1;
    mascaras = 0;

    transcurrido = 0;

    enemigos = [];
    objetos = [];
    efectos = [];
    teclas = {};

    jugador.x = 480;
    jugador.y = 300;
    jugador.invulnerable = 0;
    jugador.esperaAtaque = 0;
    jugador.direccion = 1;

    ultimoEnemigo = 0;
    ultimaMascara = 0;
    ultimoCafe = 0;

    pantalla.classList.add("oculto");

    reproducirSonido("campana");
    iniciarMusica();

    crearEnemigo();
    crearObjeto("mascara");

    actualizarMarcador();

    ultimoTiempo = performance.now();

    requestAnimationFrame(bucleJuego);
}


// 10. CREAMOS A LOS ENEMIGOS
// Cada luchador tiene características diferentes.

function crearEnemigo() {

    let tipo = "rudo";

    if (oleada === 2 && Math.random() > 0.5) {
        tipo = "fantasma";
    }

    if (oleada === 3) {

        const tipos = ["rudo", "fantasma", "destructor"];

        tipo = tipos[Math.floor(Math.random() * tipos.length)];
    }

    const datos = {
        rudo: {
            velocidad: 65,
            resistencia: 1,
            tamano: 75
        },
        fantasma: {
            velocidad: 105,
            resistencia: 1,
            tamano: 70
        },
        destructor: {
            velocidad: 45,
            resistencia: 3,
            tamano: 100
        }
    };

    const enemigo = {
        tipo: tipo,
        x: Math.random() > 0.5
            ? limites.izquierda
            : limites.derecha,
        y: aleatorio(limites.arriba, limites.abajo),
        ...datos[tipo]
    };

    enemigos.push(enemigo);
}


// 11. CREAMOS OBJETOS COLECCIONABLES

function crearObjeto(tipo) {

    objetos.push({
        tipo: tipo,
        x: aleatorio(
            limites.izquierda + 20,
            limites.derecha - 20
        ),
        y: aleatorio(
            limites.arriba + 15,
            limites.abajo - 15
        ),
        tamano: tipo === "mascara" ? 36 : 42
    });
}


// 12. MOVIMIENTO DEL PROTAGONISTA
// JavaScript detectará las teclas presionadas.

function moverJugador(delta) {

    let dx = 0;
    let dy = 0;

    if (teclas.ArrowUp || teclas.w) dy -= 1;
    if (teclas.ArrowDown || teclas.s) dy += 1;
    if (teclas.ArrowLeft || teclas.a) dx -= 1;
    if (teclas.ArrowRight || teclas.d) dx += 1;

    const longitud = Math.hypot(dx, dy);

    // Normalizamos el movimiento diagonal.

    if (longitud > 0) {
        dx /= longitud;
        dy /= longitud;
    }

    jugador.x += dx * jugador.velocidad * delta;
    jugador.y += dy * jugador.velocidad * delta;

    if (dx !== 0) {
        jugador.direccion = dx > 0 ? 1 : -1;
    }

    jugador.x = limitar(
        jugador.x,
        limites.izquierda,
        limites.derecha
    );

    jugador.y = limitar(
        jugador.y,
        limites.arriba,
        limites.abajo
    );
}


// 13. MOVIMIENTO DE LOS ENEMIGOS
// Los enemigos perseguirán automáticamente al Profe.

function moverEnemigos(delta) {

    enemigos.forEach(enemigo => {

        const dx = jugador.x - enemigo.x;
        const dy = jugador.y - enemigo.y;

        const longitud = Math.hypot(dx, dy);

        if (longitud > 0) {

            enemigo.x +=
                dx / longitud * enemigo.velocidad * delta;

            enemigo.y +=
                dy / longitud * enemigo.velocidad * delta;
        }

        // Detectamos una colisión con el protagonista.

        if (
            distancia(jugador, enemigo) < 32 &&
            jugador.invulnerable <= 0
        ) {

            vidas = Math.max(0, vidas - 1);

            // Protección temporal después de recibir daño.

            jugador.invulnerable = 2;

            reproducirSonido("dano");

            crearEfecto("¡OUCH!", jugador.x, jugador.y);
        }

    });
}


// 14. RECOLECCIÓN DE OBJETOS

function recogerObjetos() {

    objetos = objetos.filter(objeto => {

        if (distancia(jugador, objeto) < 30) {

            if (objeto.tipo === "mascara") {

                puntos += 50;
                mascaras++;

                reproducirSonido("moneda");

                crearEfecto("+50", objeto.x, objeto.y);
            }

            if (objeto.tipo === "cafe") {

                vidas = Math.min(3, vidas + 1);

                reproducirSonido("cafe");

                crearEfecto("¡CAFECITO!", objeto.x, objeto.y);
            }

            return false;
        }

        return true;
    });
}


// 15. ATAQUE NORMAL
// Eliminamos enemigos que estén cerca del jugador.

function atacar() {

    if (!jugando || jugador.esperaAtaque > 0) return;

    jugador.esperaAtaque = 0.45;

    reproducirSonido("golpe");

    efectos.push({
        tipo: "golpe",
        x: jugador.x + jugador.direccion * 35,
        y: jugador.y - 35,
        duracion: 0.3,
        tamano: 80
    });

    enemigos = enemigos.filter(enemigo => {

        if (distancia(jugador, enemigo) < 85) {

            enemigo.resistencia--;

            if (enemigo.resistencia <= 0) {

                puntos += 100;

                crearEfecto("¡K.O!", enemigo.x, enemigo.y);

                return false;
            }
        }

        return true;
    });
}


// 16. ATAQUE ESPECIAL: PLUMONAZO SUPREMO
// Necesitamos cinco máscaras para activar este poder.

function ataqueEspecial() {

    if (!jugando || mascaras < 5) return;

    mascaras -= 5;

    reproducirSonido("poder");

    efectos.push({
        tipo: "poder",
        x: jugador.x,
        y: jugador.y - 30,
        duracion: 0.7,
        tamano: 200
    });

    crearEfecto(
        "¡PLUMONAZO SUPREMO!",
        jugador.x,
        jugador.y - 80
    );

    enemigos = enemigos.filter(enemigo => {

        if (distancia(jugador, enemigo) < 170) {

            puntos += 100;

            return false;
        }

        return true;
    });

    actualizarMarcador();
}


// 17. EFECTOS VISUALES DE CÓMIC

function crearEfecto(texto, x, y) {

    efectos.push({
        tipo: "texto",
        texto: texto,
        x: x,
        y: y - 30,
        duracion: 0.8
    });
}


// 18. DIBUJAMOS LOS PERSONAJES
// Canvas permite posicionar imágenes en el escenario.

function dibujarPersonaje(imagen, x, y, tamano, direccion = 1) {

    if (!imagen.complete || !imagen.naturalWidth) return;

    ctx.save();

    // Agregamos una sombra debajo de los personajes.

    ctx.fillStyle = "rgba(0,0,0,0.25)";

    ctx.beginPath();

    ctx.ellipse(x, y, tamano * 0.3, 7, 0, 0, Math.PI * 2);

    ctx.fill();

    // Volteamos la imagen según su dirección.

    ctx.translate(x, y);
    ctx.scale(direccion, 1);

    ctx.drawImage(
        imagen,
        -tamano / 2,
        -tamano,
        tamano,
        tamano
    );

    ctx.restore();
}


// 19. DIBUJAMOS LA PARTIDA COMPLETA

function dibujarJuego() {

    // Limpiamos el lienzo sin eliminar el fondo CSS.

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Dibujamos los objetos coleccionables.

    objetos.forEach(objeto => {

        const img = imagenes[objeto.tipo];

        if (img.complete && img.naturalWidth) {

            ctx.drawImage(
                img,
                objeto.x - objeto.tamano / 2,
                objeto.y - objeto.tamano / 2,
                objeto.tamano,
                objeto.tamano
            );
        }
    });

    // Ordenamos los personajes por profundidad
    // para crear un efecto visual más natural.

    const personajes = [
        ...enemigos,
        { ...jugador, tipo: "profe" }
    ];

    personajes.sort((a, b) => a.y - b.y);

    personajes.forEach(personaje => {

        ctx.save();

        // El Profe parpadea cuando recibe daño.

        if (
            personaje.tipo === "profe" &&
            jugador.invulnerable > 0 &&
            Math.floor(transcurrido * 10) % 2 === 0
        ) {
            ctx.globalAlpha = 0.35;
        }

        dibujarPersonaje(
            imagenes[personaje.tipo],
            personaje.x,
            personaje.y,
            personaje.tamano,
            personaje.tipo === "profe"
                ? jugador.direccion
                : (jugador.x > personaje.x ? 1 : -1)
        );

        ctx.restore();
    });

    // Dibujamos los efectos de combate.

    efectos.forEach(efecto => {

        if (efecto.tipo === "texto") {

            ctx.font = "bold 22px Impact, Arial";
            ctx.textAlign = "center";
            ctx.strokeStyle = "#181818";
            ctx.lineWidth = 5;
            ctx.fillStyle = "#ffd23f";

            ctx.strokeText(
                efecto.texto,
                efecto.x,
                efecto.y
            );

            ctx.fillText(
                efecto.texto,
                efecto.x,
                efecto.y
            );

        } else {

            const img = imagenes[efecto.tipo];

            if (img.complete && img.naturalWidth) {

                ctx.drawImage(
                    img,
                    efecto.x - efecto.tamano / 2,
                    efecto.y - efecto.tamano / 2,
                    efecto.tamano,
                    efecto.tamano
                );
            }
        }
    });
}


// 20. BUCLE PRINCIPAL DEL VIDEOJUEGO
// Chicos, este es el corazón de nuestro proyecto.
// Actualiza movimientos, tiempo, enemigos y colisiones.

function bucleJuego(ahora) {

    if (!jugando) return;

    const delta = Math.min(
        (ahora - ultimoTiempo) / 1000,
        0.05
    );

    ultimoTiempo = ahora;

    transcurrido += delta;

    tiempo = Math.max(0, Math.ceil(60 - transcurrido));

    jugador.invulnerable = Math.max(
        0, jugador.invulnerable - delta
    );

    jugador.esperaAtaque = Math.max(
        0, jugador.esperaAtaque - delta
    );

    // Cambiamos de oleada cada veinte segundos.

    const nuevaOleada =
        transcurrido < 20 ? 1 :
        transcurrido < 40 ? 2 : 3;

    if (nuevaOleada !== oleada) {

        oleada = nuevaOleada;

        puntos += 200;

        reproducirSonido("campana");

        crearEfecto(
            "¡OLEADA " + oleada + "!",
            480,
            230
        );
    }

    // Aumentamos la frecuencia de los enemigos.

    const frecuencia =
        oleada === 1 ? 2.8 :
        oleada === 2 ? 2 :
        1.4;

    if (transcurrido - ultimoEnemigo >= frecuencia) {

        if (enemigos.length < 12) {
            crearEnemigo();
        }

        ultimoEnemigo = transcurrido;
    }

    // Aparece una máscara cada dos segundos.

    if (transcurrido - ultimaMascara >= 2) {

        if (objetos.length < 12) {
            crearObjeto("mascara");
        }

        ultimaMascara = transcurrido;
    }

    // Aparece un café cada doce segundos.

    if (transcurrido - ultimoCafe >= 12) {

        if (vidas < 3) {
            crearObjeto("cafe");
        }

        ultimoCafe = transcurrido;
    }

    moverJugador(delta);
    moverEnemigos(delta);
    recogerObjetos();

    // Eliminamos los efectos que ya terminaron.

    efectos = efectos.filter(efecto => {

        efecto.duracion -= delta;

        if (efecto.tipo === "texto") {
            efecto.y -= 25 * delta;
        }

        return efecto.duracion > 0;
    });

    actualizarMarcador();
    dibujarJuego();

    // Comprobamos si ganamos o perdimos.

    if (vidas <= 0) {

        finalizarJuego(false);
        return;
    }

    if (tiempo <= 0) {

        finalizarJuego(true);
        return;
    }

    requestAnimationFrame(bucleJuego);
}


// 21. FINAL DE LA PARTIDA

function finalizarJuego(victoria) {

    jugando = false;

    teclas = {};

    detenerMusica();

    if (victoria) {

        puntos += 700;

        mensaje.textContent = "¡EL PROFE ES EL CAMPEÓN!";

        descripcion.textContent =
            "¡Materia aprobada! Puntuación final: " + puntos;

        sonidoVictoria();

    } else {

        mensaje.textContent = "¡REPROBADO EN EL RING!";

        descripcion.textContent =
            "Nos vemos en la revancha. Puntos: " + puntos;

        sonidoDerrota();
    }

    botonIniciar.textContent = "¡REVANCHA!";

    actualizarMarcador();

    pantalla.classList.remove("oculto");
}


// 22. CONTROLES DE TECLADO

document.addEventListener("keydown", evento => {

    const tecla = evento.key.length === 1
        ? evento.key.toLowerCase()
        : evento.key;

    if (jugando && [
        "ArrowUp", "ArrowDown", "ArrowLeft",
        "ArrowRight", " "
    ].includes(tecla)) {

        evento.preventDefault();
    }

    teclas[tecla] = true;

    if (tecla === " " && !evento.repeat) {
        atacar();
    }

    if (tecla === "e" && !evento.repeat) {
        ataqueEspecial();
    }
});

document.addEventListener("keyup", evento => {

    const tecla = evento.key.length === 1
        ? evento.key.toLowerCase()
        : evento.key;

    teclas[tecla] = false;
});

window.addEventListener("blur", () => {
    teclas = {};
});


// 23. CONTROLES PARA CELULARES
// Pointer Events funciona con mouse y pantallas táctiles.

document.querySelectorAll("[data-tecla]").forEach(boton => {

    const tecla = boton.dataset.tecla;

    boton.addEventListener("pointerdown", evento => {

        evento.preventDefault();

        boton.setPointerCapture(evento.pointerId);

        teclas[tecla] = true;
    });

    function soltar() {
        teclas[tecla] = false;
    }

    boton.addEventListener("pointerup", soltar);
    boton.addEventListener("pointercancel", soltar);
    boton.addEventListener("lostpointercapture", soltar);
});


// 24. CONECTAMOS LOS BOTONES

botonIniciar.addEventListener("click", iniciarJuego);

botonAtacar.addEventListener("click", atacar);

botonEspecial.addEventListener("click", ataqueEspecial);


// Botón para activar o desactivar el sonido.

botonSonido.addEventListener("click", () => {

    sonidoActivo = !sonidoActivo;

    botonSonido.textContent = sonidoActivo
        ? "🔊 Sonido"
        : "🔇 Sin sonido";

    if (!sonidoActivo) {

        detenerMusica();

        Object.values(sonidos).forEach(audio => audio.pause());

    } else {

        prepararAudio();

        if (jugando) {
            iniciarMusica();
        }
    }
});


// 25. PREPARAMOS EL MARCADOR INICIAL

actualizarMarcador();


// FIN DEL CÓDIGO
// ¡La clase terminó, la lucha apenas comienza!
