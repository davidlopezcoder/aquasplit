// ===== Elementos del HTML =====
const juego    = document.getElementById('juego');
const mundo    = document.getElementById('mundo');
const gota     = document.getElementById('gota');
const puntosEl = document.getElementById('puntos');
const pantalla = document.getElementById('pantalla');
const titulo   = document.getElementById('titulo');
const texto    = document.getElementById('texto');
const boton    = document.getElementById('boton');
const consejo = document.getElementById('consejo');
const estatus = document.getElementById('estatus');

// Estado del juego
let y = 250;
let vy = 0;
let jugando = false;
let nivelActual = 0;   // índice en el arreglo NIVEL (0, 1 o 2)
let tubosPasados = 0;  
let tubos = [];     // aquí se guardan los tubos que están en pantalla
let cuadros = 0;    // cuenta los cuadros, para saber cuándo crear un tubo 
let VELOCIDAD  = 2.5;  // qué tan rápido vienen los tubos

//Ajustes 
const GRAVEDAD   = 0.3;   // qué tan fuerte jala hacia abajo
const ALETEO     = -7;    // qué tan fuerte sube al tocar
const SUELO      = 90;

const SEPARACION_X = 250; //separacion horizontal entre los tubos
let TUBOS_POR_NIVEL = 5;


//Definimos las caracteristicas de cada nivel
const NIVEL = [
  {numero: "1", consejo: "Cierra la llave mientras te lavas los dientes." , nombre:"El bosque", HUECO: 250}, 
  {numero: "2", consejo: "Reporta las fugas de agua que veas en la calle.", nombre:"La cuidad futurista", HUECO: 200},
  {numero: "3", consejo: "No tires aceite ni basura al drenaje: contamina el agua.", nombre:"El mundo sin agua", HUECO: 150}
];

function empezar() {
  //RESTABLECEMOS LAS VARIABLES DEL ESTADO DEL JUEGO
  TUBOS_POR_NIVEL = 5;
  VELOCIDAD = 2.5; //Reiniciar la velocidad con la que avanzan los tubos
  tubos = [];
  cuadros = 0;
  mundo.innerHTML = '';   // borra los tubos de la partida anterior
  y = 250;
  vy = 0;
  nivelActual = 0;
  tubosPasados = 0;
  jugando = true;
  pantalla.classList.add('oculta');   // esconde la pantalla de inicio
  mostrarNivel();                     // muestra "Nivel 1: El bosque"
}

function subirNivel() {
  nivelActual++;
  TUBOS_POR_NIVEL+=2; //aumentar la cantidad de tubos por dos
  VELOCIDAD++;
  tubosPasados = 0;

  if (nivelActual >= NIVEL.length) parar('Felicidades, has ganado el juego :)');
  else mostrarNivel();
  
}
function mostrarNivel(){
  puntosEl.textContent = 'Nivel ' + NIVEL[nivelActual].numero + ': ' + NIVEL[nivelActual].nombre;
  juego.dataset.escena = nivelActual + 1;   // ← agrega esta
}
function aletear(){
    vy=ALETEO;
}

//Bucle principal (60 veces por segundo)
function bucle() {
  if (jugando) {
    // 1. Mover la gota
    vy += GRAVEDAD;
    y += vy;
    gota.style.top = y + 'px';
  }
  requestAnimationFrame(bucle);
}

function parar(aviso){ //El aviso es el mensaje de que perdió
  jugando = false;
  boton.textContent = 'Otra vez';
  estatus.textContent = aviso;
  pantalla.classList.remove('oculta');
  if (nivelActual < NIVEL.length) {
    consejo.textContent = NIVEL[nivelActual].consejo;   // perdiste: consejo del nivel
  } else {
    consejo.textContent = '';                            // ganaste: sin consejo
  }
}
//Controles
document.addEventListener('keydown', function (e) {
  if (e.code === 'Space') {
    e.preventDefault();
    if (jugando ==true ) aletear();
    else if (jugando ==false)empezar();
  }
});
// Celular: tocar la pantalla aletea
document.addEventListener('touchstart', function (e) {
  if (jugando) {
    e.preventDefault();   // evita que el navegador haga scroll o zoom con el toque
    aletear();
  }
}, { passive: false });

// Computadora: dar clic también aletea
juego.addEventListener('mousedown', function () {
  if (jugando) aletear();
});

// === CREAR LOS TUBOS ===
function crearTubos() {
  const hueco = NIVEL[nivelActual].HUECO;
  const piso  = juego.clientHeight - SUELO;

  // 1. Escoge el centro del hueco al azar.
  // Debe quedar lejos del techo y del piso, por lo menos hueco/2 + 40.
  const margen = hueco / 2 + 40;
  const centro = margen + Math.random() * (piso - margen - margen);

  // 2. Tubo de arriba
  const arriba = document.createElement('div');
  arriba.className = 'tubo';
  arriba.style.top = '0px';
  arriba.style.height = centro - hueco/2 + 'px';

  // 3. Tubo de abajo
  const inicioAbajo = centro + hueco / 2;   // donde termina el hueco
  const abajo = document.createElement('div');
  abajo.className = 'tubo';
  abajo.style.top = inicioAbajo + 'px';
  abajo.style.height = piso - inicioAbajo + 'px';

  // 4. Ponerlos en la página
  mundo.appendChild(arriba);
  mundo.appendChild(abajo);

  // 5. Guardar sus datos (empiezan a la derecha, fuera de la pantalla)
  tubos.push({ arriba: arriba, abajo: abajo, x: juego.clientWidth, centro: centro, hueco: hueco, pasado: false });
}

function moverTubos() {
  for (const t of tubos) {
    t.x -= VELOCIDAD;                    // avanza a la izquierda
    t.arriba.style.left = t.x + 'px';    // mueve el div de arriba
    t.abajo.style.left = t.x + 'px';      // mueve el div de abajo
  }

  // Borrar el primer tubo cuando ya salió por la izquierda
  if (tubos.length > 0 && tubos[0].x < -70) {
    tubos[0].arriba.remove();
    tubos[0].abajo.remove();                      // también hay que quitar el de abajo
    tubos.shift();                       // lo saca del arreglo
  }
}

function bucle() {
  if (jugando) {
    // 1. Mover la gota
    vy += GRAVEDAD;
    y += vy;
    gota.style.top = y + 'px';

    // 2. Crear un tubo cada cierto tiempo
    cuadros++;
    if (cuadros %  Math.round(SEPARACION_X / VELOCIDAD)===0) crearTubos();

    // 3. Mover los tubos
    moverTubos();
    // 4. Revisar choques
    revisarChoques();
  }
  requestAnimationFrame(bucle);
}

function revisarChoques() {
  const piso = juego.clientHeight - SUELO;

  // 1. Suelo: la parte de abajo de la gota (y + 40) pasó el piso
  if ((y+40)>=piso) {//si la gota colisiona
    parar('Te contaminaste :(');
    return;   // ya perdió, no hace falta revisar más
  }
  for (const t of tubos) {
    // 2. ¿Ya pasó este tubo? (el borde derecho del tubo quedó detrás de la gota)
    if (!t.pasado && t.x + 70 < 80) {
      t.pasado = true;
      tubosPasados++;
      if (tubosPasados === TUBOS_POR_NIVEL) subirNivel();
    }

    // 3. ¿Choca con este tubo?
    const dentroDelTubo = 80 + 40 > t.x && 80 < t.x + 70;   // la gota está a la altura horizontal del tubo
    const arribaDelHueco = y < t.centro - t.hueco / 2;        // la cabeza de la gota se salió por arriba
    const abajoDelHueco  = y + 40 > t.centro + t.hueco / 2;   // la parte de abajo se salió por abajo

    if (dentroDelTubo && (arribaDelHueco || abajoDelHueco)) {
      parar('Te contaminaste :(');
      return;
    }
  }
}
boton.onclick = empezar;
requestAnimationFrame(bucle);