// ============================================================
// TAILGATING - GAMEBREAKERS
// Archivo: game.js (CORREGIDO)
// ============================================================

// ------------------------------------------------------------
// Compatibilidad: roundRect() para navegadores antiguos
// ------------------------------------------------------------
if (!CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    this.moveTo(x + r, y);
    this.arcTo(x + w, y, x + w, y + h, r);
    this.arcTo(x + w, y + h, x, y + h, r);
    this.arcTo(x, y + h, x, y, r);
    this.arcTo(x, y, x + w, y, r);
    this.closePath();
    return this;
  };
}

// ------------------------------------------------------------
// Canvas
// ------------------------------------------------------------
const canvas = document.getElementById('pantalla');
const ctx = canvas.getContext('2d');

// Estado del carro
const carro = {
  x: 0,
  y: 0,
  velocidad: 0,
  maxVelocidad: 180,
  ondaCorneta: 0,
  inclinacion: 0
};

// Sonido de la corneta (se carga UNA sola vez)
const sonidoCorneta = new Audio('corneta.mp3'); // ← ajusta el nombre/ruta
sonidoCorneta.volume = 0.6;
sonidoCorneta.preload = 'auto';
sonidoCorneta.load();

// ------------------------------------------------------------
// Ajuste de pantalla
// ------------------------------------------------------------
function ajustarPantalla() {
  const rect = canvas.getBoundingClientRect();
  canvas.width  = Math.max(1, Math.floor(rect.width));
  canvas.height = Math.max(1, Math.floor(rect.height));

  const margenPista = canvas.width * 0.14;
  carro.x = Math.max(margenPista, Math.min(canvas.width - margenPista, carro.x || canvas.width / 2));
  carro.y = canvas.height - 95;
}

// ------------------------------------------------------------
// Referencias DOM
// ------------------------------------------------------------
const pantallaIntro = document.getElementById('pantalla-intro');
const videoIntro    = document.getElementById('video-intro');
const btnIniciar    = document.getElementById('btn-iniciar');

const hud = {
  tiempo:       document.getElementById('tiempo'),
  puntos:       document.getElementById('puntos'),
  exp:          document.getElementById('exp'),
  kmh:          document.getElementById('kmh'),
  botellas:     document.getElementById('botellas'),
  barraNitro:   document.getElementById('barra-nitro'),
  barraPeligro: document.getElementById('barra-peligro'),
  barraTiempo:  document.getElementById('barra-tiempo'),
  barraExp:     document.getElementById('barra-exp')
};

// ------------------------------------------------------------
// Estado del juego
// ------------------------------------------------------------
const juego = {
  puntos: 0,
  exp: 0,
  tiempo: 60,
  botellas: 0,
  nitroActivo: 0,
  persecucion: 25,
  estado: 'INICIO',
  mensaje: ''
};

let obstaculos = [];
let movimientoPista = 0;
let contadorFrames = 0;

// Ajuste inicial
ajustarPantalla();
carro.x = canvas.width / 2;
carro.y = canvas.height - 95;
window.addEventListener('resize', ajustarPantalla);

// ------------------------------------------------------------
// Inicio de partida e intro
// ------------------------------------------------------------
function iniciarPartida() {
  juego.puntos = 0;
  juego.exp = 0;
  juego.tiempo = 60;
  juego.botellas = 0;
  juego.nitroActivo = 0;
  juego.persecucion = 25;
  juego.estado = 'JUGANDO';
  carro.x = canvas.width / 2;
  carro.y = canvas.height - 95;
  carro.velocidad = 0;
  obstaculos = [];
}

function activarIntro() {
  if (pantallaIntro && juego.estado === 'INICIO') {
    if (videoIntro && videoIntro.paused) {
      if (btnIniciar) btnIniciar.style.display = 'none';
      videoIntro.style.display = 'block';

      videoIntro.play().catch(() => {
        pantallaIntro.style.display = 'none';
        iniciarPartida();
      });

      videoIntro.onended = () => {
        pantallaIntro.style.display = 'none';
        iniciarPartida();
      };
    } else {
      if (videoIntro) videoIntro.pause();
      pantallaIntro.style.display = 'none';
      iniciarPartida();
    }
  } else if (juego.estado !== 'JUGANDO') {
    iniciarPartida();
  }
}

if (btnIniciar) {
  btnIniciar.addEventListener('click', () => {
    btnIniciar.blur();
    activarIntro();
  });
}

// ------------------------------------------------------------
// Controles
// ------------------------------------------------------------
const teclas = {};
const teclasDelJuego = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'];

window.addEventListener('keydown', (e) => {
  if (teclasDelJuego.includes(e.code)) {
    e.preventDefault();
  }

  teclas[e.code] = true;

  if (e.code === 'Enter') {
    activarIntro();
  }

  // ✅ Corneta: efecto visual + sonido (AQUÍ, dentro del keydown)
  if (e.code === 'KeyH' && carro.ondaCorneta === 0 && juego.estado === 'JUGANDO') {
    carro.ondaCorneta = 10;
    activarEfectoCorneta();

    sonidoCorneta.currentTime = 0;
    sonidoCorneta.play().catch(() => {});
  }

  if (e.code === 'Space' && juego.botellas >= 3 && juego.nitroActivo === 0 && juego.estado === 'JUGANDO') {
    juego.botellas = 0;
    juego.nitroActivo = 180;
  }
});

window.addEventListener('keyup', (e) => { teclas[e.code] = false; });

// ------------------------------------------------------------
// Generar trafico
// ------------------------------------------------------------
function generarElemento() {
  const carriles = [-1, 0, 1];
  const carril = carriles[Math.floor(Math.random() * carriles.length)];
  const azar = Math.random();

  if (azar < 0.22) {
    obstaculos.push({ tipo: 'camion', carril: carril, z: 0.04, esquivado: false });
  } else if (azar < 0.38) {
    obstaculos.push({ tipo: 'moto', carril: carril, z: 0.04, esquivado: false });
  } else if (azar < 0.55) {
    const colores = ['#94a3b8', '#e11d48', '#eab308', '#8b5cf6'];
    obstaculos.push({
      tipo: 'npc',
      carril: carril,
      z: 0.04,
      color: colores[Math.floor(Math.random() * colores.length)],
      esquivado: false
    });
  } else if (azar < 0.74) {
    obstaculos.push({ tipo: 'nitro', carril: carril, z: 0.04 });
  } else if (azar < 0.88) {
    const ladoInicio = Math.random() < 0.5 ? -1.15 : 1.15;
    obstaculos.push({
      tipo: 'peaton',
      posXRelativa: ladoInicio,
      direccion: ladoInicio < 0 ? 0.011 : -0.011,
      z: 0.04,
      asustado: false
    });
  } else {
    obstaculos.push({
      tipo: 'semaforo',
      carril: 0,
      z: 0.04,
      enRojo: Math.random() < 0.55,
      evaluado: false
    });
  }
}

function activarEfectoCorneta() {
  obstaculos.forEach(obj => {
    if (obj.z > 0.2 && obj.z < 0.92) {
      if (obj.tipo === 'npc' || obj.tipo === 'camion' || obj.tipo === 'moto') {
        obj.carril = obj.carril === 0 ? (Math.random() < 0.5 ? -1 : 1) : 0;
      } else if (obj.tipo === 'peaton') {
        obj.asustado = true;
      }
    }
  });
}

// ------------------------------------------------------------
// Proyeccion pseudo-3D
// ------------------------------------------------------------
function proyectarX(carrilOOffset, z) {
  const anchoArriba = canvas.width * 0.14;
  const anchoAbajo = canvas.width * 0.84;
  const centro = canvas.width / 2;
  const anchoActual = anchoArriba + (anchoAbajo - anchoArriba) * z;
  return centro + carrilOOffset * (anchoActual / 3);
}

function proyectarY(z) {
  const horizonte = canvas.height * 0.36;
  return horizonte + (canvas.height - horizonte) * z;
}

// ------------------------------------------------------------
// Logica principal
// ------------------------------------------------------------
function actualizar() {
  if (juego.estado !== 'JUGANDO') return;

  contadorFrames++;
  carro.y = canvas.height - 95;

  if (contadorFrames % 60 === 0) {
    juego.tiempo--;
    if (juego.tiempo <= 0) {
      juego.estado = 'GANASTE';
      juego.mensaje = 'LLEGASTE A LA ZONA SEGURA!';
    }
  }

  const topeActual = juego.nitroActivo > 0 ? 240 : carro.maxVelocidad;
  if (juego.nitroActivo > 0) {
    juego.nitroActivo--;
    carro.velocidad = Math.min(topeActual, carro.velocidad + 4);
  } else if (teclas['ArrowUp']) {
    carro.velocidad = Math.min(topeActual, carro.velocidad + 1.6);
  } else if (teclas['ArrowDown']) {
    carro.velocidad = Math.max(0, carro.velocidad - 3.2);
  } else {
    carro.velocidad = Math.max(0, carro.velocidad - 0.5);
  }

  carro.inclinacion = 0;
  if (carro.velocidad > 5) {
    const velGiro = canvas.width * 0.008;
    if (teclas['ArrowLeft']) {
      carro.x -= velGiro;
      carro.inclinacion = -0.05;
    }
    if (teclas['ArrowRight']) {
      carro.x += velGiro;
      carro.inclinacion = 0.05;
    }
  }

  const margenPista = canvas.width * 0.14;
  carro.x = Math.max(margenPista, Math.min(canvas.width - margenPista, carro.x));

  if (carro.velocidad >= 120) {
    if (contadorFrames % 15 === 0) juego.exp += 5;
    juego.persecucion = Math.max(5, juego.persecucion - 0.08);
  } else {
    juego.persecucion += 0.12;
  }

  if (juego.persecucion >= 100) {
    juego.estado = 'PERDISTE';
    juego.mensaje = 'TE ALCANZARON LOS PERSEGUIDORES!';
  }

  if (carro.ondaCorneta > 0) {
    carro.ondaCorneta += 18;
    if (carro.ondaCorneta > 340) carro.ondaCorneta = 0;
  }

  movimientoPista = (movimientoPista + carro.velocidad * 0.22) % 60;

  if (carro.velocidad > 20 && contadorFrames % 48 === 0) {
    generarElemento();
  }

  const avanceZ = (carro.velocidad / 180) * 0.016;

  obstaculos.forEach(obj => {
    const esVehiculo = (obj.tipo === 'npc' || obj.tipo === 'camion' || obj.tipo === 'moto');
    obj.z += esVehiculo ? Math.max(0.003, avanceZ * 0.65) : avanceZ;

    if (obj.tipo === 'peaton') {
      const mult = obj.asustado ? 2.6 : 1;
      obj.posXRelativa += obj.direccion * mult;
    }

    const objX = obj.tipo === 'peaton' ? proyectarX(obj.posXRelativa, obj.z) : proyectarX(obj.carril, obj.z);

    if (obj.z > 0.72 && obj.z < 0.84) {
      const distX = Math.abs(carro.x - objX);

      if (obj.tipo === 'nitro' && distX < 65) {
        juego.botellas = Math.min(3, juego.botellas + 1);
        juego.puntos += 50;
        obj.z = 2;
      } else if (obj.tipo === 'semaforo' && !obj.evaluado) {
        obj.evaluado = true;
        if (obj.enRojo && carro.velocidad > 15) {
          juego.puntos = Math.max(0, juego.puntos - 100);
        } else {
          juego.puntos += 50;
        }
      } else if (esVehiculo || obj.tipo === 'peaton') {
        const radioChoque = obj.tipo === 'moto' ? 38 : (obj.tipo === 'camion' ? 60 : 50);
        if (distX < radioChoque) {
          if (carro.velocidad > 145 && esVehiculo) {
            juego.estado = 'PERDISTE';
            juego.mensaje = 'IMPACTO CRITICO A ALTA VELOCIDAD!';
          } else {
            carro.velocidad *= 0.45;
            juego.puntos = Math.max(0, juego.puntos - 75);
            juego.persecucion = Math.min(100, juego.persecucion + 22);
            obj.z = 2;
          }
        } else if (distX < 95 && !obj.esquivado && esVehiculo) {
          obj.esquivado = true;
          juego.puntos += 120;
        }
      }
    }
  });

  obstaculos = obstaculos.filter(o => o.z <= 1.15);

  actualizarHUD();
}

// ------------------------------------------------------------
// HUD
// ------------------------------------------------------------
function actualizarHUD() {
  if (hud.tiempo) hud.tiempo.textContent = juego.tiempo + 's';
  if (hud.puntos) hud.puntos.textContent = String(juego.puntos).padStart(4, '0');
  if (hud.exp) hud.exp.textContent = juego.exp;
  if (hud.kmh) hud.kmh.textContent = Math.round(carro.velocidad);
  if (hud.botellas) hud.botellas.textContent = juego.botellas + '/3';
  if (hud.barraNitro) hud.barraNitro.style.width = ((juego.botellas / 3) * 100) + '%';
  if (hud.barraPeligro) hud.barraPeligro.style.width = juego.persecucion + '%';
  if (hud.barraTiempo) hud.barraTiempo.style.width = ((juego.tiempo / 60) * 100) + '%';
  if (hud.barraExp) hud.barraExp.style.width = Math.min(100, (juego.exp % 500) / 5) + '%';
}

// ------------------------------------------------------------
// Dibujo principal
// ------------------------------------------------------------
function dibujar() {
  const horizonte = canvas.height * 0.36;
  const centro = canvas.width / 2;
  const anchoArriba = canvas.width * 0.14;
  const anchoAbajo = canvas.width * 0.84;

  // Cielo
  const cielo = ctx.createLinearGradient(0, 0, 0, horizonte);
  cielo.addColorStop(0, '#090514');
  cielo.addColorStop(0.55, '#1e1035');
  cielo.addColorStop(1, '#4c1d95');
  ctx.fillStyle = cielo;
  ctx.fillRect(0, 0, canvas.width, horizonte);

  // Estrellas
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  for (let s = 0; s < 45; s++) {
    const sx = (s * 173) % canvas.width;
    const sy = (s * 89) % (horizonte * 0.7);
    ctx.fillRect(sx, sy, 2, 2);
  }

  // Sol
  const radioSol = Math.min(canvas.width, canvas.height) * 0.14;
  const solGrad = ctx.createLinearGradient(0, horizonte - radioSol * 1.6, 0, horizonte);
  solGrad.addColorStop(0, '#facc15');
  solGrad.addColorStop(0.5, '#f97316');
  solGrad.addColorStop(1, '#db2777');
  ctx.fillStyle = solGrad;
  ctx.beginPath();
  ctx.arc(centro, horizonte - radioSol * 0.55, radioSol, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#3b0764';
  for (let r = 0; r < 4; r++) {
    const ry = horizonte - radioSol * 0.45 + r * (radioSol * 0.16);
    ctx.fillRect(centro - radioSol, ry, radioSol * 2, 2 + r * 1.2);
  }

  // Ciudad
  ctx.fillStyle = '#110a24';
  for (let i = 0; i < canvas.width; i += 44) {
    const alt = 30 + ((i * 29) % 65);
    ctx.fillRect(i, horizonte - alt, 40, alt);
    if (i % 88 === 0) {
      ctx.fillRect(i + 15, horizonte - alt - 18, 10, 18);
    }
  }

  dibujarTorresLaterales(horizonte);

  // Terreno
  ctx.fillStyle = '#0c061c';
  ctx.fillRect(0, horizonte, canvas.width, canvas.height - horizonte);

  // Pista
  const pistaGrad = ctx.createLinearGradient(0, horizonte, 0, canvas.height);
  pistaGrad.addColorStop(0, '#1e1035');
  pistaGrad.addColorStop(0.5, '#4c1d95');
  pistaGrad.addColorStop(1, '#86198f');
  ctx.fillStyle = pistaGrad;
  ctx.beginPath();
  ctx.moveTo(centro - anchoArriba / 2, horizonte);
  ctx.lineTo(centro + anchoArriba / 2, horizonte);
  ctx.lineTo(centro + anchoAbajo / 2, canvas.height);
  ctx.lineTo(centro - anchoAbajo / 2, canvas.height);
  ctx.fill();

  // Bordes
  ctx.strokeStyle = '#00f0ff';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(centro - anchoArriba / 2, horizonte);
  ctx.lineTo(centro - anchoAbajo / 2, canvas.height);
  ctx.moveTo(centro + anchoArriba / 2, horizonte);
  ctx.lineTo(centro + anchoAbajo / 2, canvas.height);
  ctx.stroke();

  // Lineas de carril
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.lineWidth = 3;
  ctx.setLineDash([30, 30]);
  ctx.lineDashOffset = -movimientoPista;
  [-1, 1].forEach(lado => {
    ctx.beginPath();
    ctx.moveTo(centro + (lado * anchoArriba) / 6, horizonte);
    ctx.lineTo(centro + (lado * anchoAbajo) / 6, canvas.height);
    ctx.stroke();
  });
  ctx.setLineDash([]);

  // Trafico
  obstaculos.sort((a, b) => a.z - b.z).forEach(obj => {
    const y = proyectarY(obj.z);
    const escala = 0.22 + obj.z * 0.95;

    if (obj.tipo === 'semaforo') {
      dibujarSemaforoEsquina(y, obj.z, escala, obj.enRojo);
    } else if (obj.tipo === 'camion') {
      const x = proyectarX(obj.carril, obj.z);
      dibujarCamion(x, y, escala);
    } else if (obj.tipo === 'moto') {
      const x = proyectarX(obj.carril, obj.z);
      dibujarMoto(x, y, escala);
    } else if (obj.tipo === 'npc') {
      const x = proyectarX(obj.carril, obj.z);
      dibujarAutoNPC(x, y, escala, obj.color);
    } else if (obj.tipo === 'nitro') {
      const x = proyectarX(obj.carril, obj.z);
      dibujarBotellaNitro(x, y, escala);
    } else if (obj.tipo === 'peaton') {
      const x = proyectarX(obj.posXRelativa, obj.z);
      dibujarPeatonAnimado(x, y, escala, obj.asustado);
    }
  });

  // Onda corneta
  if (carro.ondaCorneta > 0) {
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 240, 255, ' + (1 - carro.ondaCorneta / 340) + ')';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(carro.x, carro.y, carro.ondaCorneta, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Carro jugador
  dibujarCarroJugador(carro.x, carro.y, carro.inclinacion);

  // Pantallas
  if (juego.estado === 'INICIO' && (!pantallaIntro || pantallaIntro.style.display === 'none')) {
    dibujarPantallaInicio();
  } else if (juego.estado !== 'JUGANDO' && juego.estado !== 'INICIO') {
    ctx.fillStyle = 'rgba(9, 5, 20, 0.85)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = juego.estado === 'GANASTE' ? '#00f59b' : '#ff2a5f';
    ctx.font = 'bold 34px Courier New';
    ctx.fillText(juego.estado, centro, canvas.height * 0.38);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 18px Courier New';
    ctx.fillText(juego.mensaje, centro, canvas.height * 0.46);
    ctx.fillStyle = '#00f0ff';
    ctx.fillText('PUNTOS FINALES: ' + juego.puntos, centro, canvas.height * 0.54);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '15px Courier New';
    ctx.fillText('Presiona ENTER para volver a jugar', centro, canvas.height * 0.64);
    ctx.textAlign = 'start';
  }
}

// ------------------------------------------------------------
// Torres
// ------------------------------------------------------------
function dibujarTorresLaterales(horizonte) {
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(25, horizonte - 135, 36, 135);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(20, horizonte - 142, 46, 8);
  for (let wy = horizonte - 125; wy < horizonte - 10; wy += 12) {
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(32, wy, 22, 5);
  }

  const rx = canvas.width - 145;

  const g1 = ctx.createLinearGradient(rx, horizonte - 165, rx + 42, horizonte);
  g1.addColorStop(0, '#38bdf8');
  g1.addColorStop(1, '#7e22ce');
  ctx.fillStyle = g1;
  ctx.fillRect(rx, horizonte - 165, 42, 165);
  ctx.fillStyle = '#d946ef';
  ctx.fillRect(rx - 2, horizonte - 172, 46, 7);

  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(rx + 50, horizonte - 145, 38, 145);
  ctx.fillStyle = '#93c5fd';
  for (let wy = horizonte - 130; wy < horizonte - 10; wy += 14) {
    ctx.fillRect(rx + 56, wy, 26, 4);
  }

  ctx.fillStyle = '#86198f';
  ctx.fillRect(rx + 96, horizonte - 175, 40, 175);
  ctx.fillStyle = '#00f0ff';
  for (let wy = horizonte - 160; wy < horizonte - 10; wy += 18) {
    ctx.fillRect(rx + 93, wy, 46, 5);
  }
}

// ------------------------------------------------------------
// Camion
// ------------------------------------------------------------
function dibujarCamion(x, y, escala) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(escala, escala);

  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(-52, -4, 104, 12);

  ctx.fillStyle = '#09090b';
  ctx.fillRect(-48, -16, 16, 20);
  ctx.fillRect(32, -16, 16, 20);

  ctx.fillStyle = '#cbd5e1';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 3;
  ctx.fillRect(-46, -95, 92, 80);
  ctx.strokeRect(-46, -95, 92, 80);

  ctx.beginPath();
  ctx.moveTo(0, -95);
  ctx.lineTo(0, -15);
  ctx.stroke();

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-48, -18, 96, 10);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(-44, -16, 16, 6);
  ctx.fillRect(28, -16, 16, 6);

  ctx.restore();
}

// ------------------------------------------------------------
// Moto
// ------------------------------------------------------------
function dibujarMoto(x, y, escala) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(escala, escala);

  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 18, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#09090b';
  ctx.fillRect(-6, -18, 12, 20);

  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.moveTo(-12, -16);
  ctx.lineTo(12, -16);
  ctx.lineTo(8, -28);
  ctx.lineTo(-8, -28);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ff1e56';
  ctx.fillRect(-5, -24, 10, 5);

  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.roundRect(-14, -48, 28, 24, 8);
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(0, -56, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// ------------------------------------------------------------
// NPC Sedan
// ------------------------------------------------------------
function dibujarAutoNPC(x, y, escala, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(escala, escala);

  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 52, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#09090b';
  ctx.fillRect(-46, -16, 15, 20);
  ctx.fillRect(31, -16, 15, 20);

  ctx.fillStyle = color;
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-45, -32, 90, 30, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.moveTo(-34, -32);
  ctx.lineTo(-25, -48);
  ctx.lineTo(25, -48);
  ctx.lineTo(34, -32);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ef4444';
  ctx.fillRect(-40, -24, 18, 7);
  ctx.fillRect(22, -24, 18, 7);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(34, -24, 6, 7);

  ctx.restore();
}

// ------------------------------------------------------------
// Semaforo
// ------------------------------------------------------------
function dibujarSemaforoEsquina(y, z, escala, enRojo) {
  const anchoArriba = canvas.width * 0.14;
  const anchoAbajo = canvas.width * 0.84;
  const centro = canvas.width / 2;
  const anchoPista = anchoArriba + (anchoAbajo - anchoArriba) * z;

  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  const numFranjas = 6;
  const anchoFranja = (anchoPista * 0.7) / numFranjas;
  for (let i = 0; i < numFranjas; i++) {
    const fx = centro - (anchoPista * 0.42) + i * (anchoPista / numFranjas);
    ctx.fillRect(fx, y - 6 * escala, anchoFranja * 0.65, 10 * escala);
  }

  const xEsquina = centro + anchoPista / 2 + 18 * escala;
  ctx.save();

  ctx.fillStyle = '#334155';
  ctx.fillRect(xEsquina - 3 * escala, y - 105 * escala, 6 * escala, 105 * escala);
  ctx.fillRect(xEsquina - 28 * escala, y - 102 * escala, 30 * escala, 5 * escala);

  const cajaX = xEsquina - 34 * escala;
  const cajaY = y - 105 * escala;
  const cajaW = 16 * escala;
  const cajaH = 42 * escala;
  ctx.fillStyle = '#090d16';
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1.5;
  ctx.fillRect(cajaX, cajaY, cajaW, cajaH);
  ctx.strokeRect(cajaX, cajaY, cajaW, cajaH);

  ctx.fillStyle = enRojo ? '#ff1e1e' : '#450a0a';
  if (enRojo) { ctx.shadowColor = '#ff1e1e'; ctx.shadowBlur = 18; }
  ctx.beginPath();
  ctx.arc(cajaX + cajaW / 2, cajaY + 9 * escala, 4.5 * escala, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.fillStyle = '#422006';
  ctx.beginPath();
  ctx.arc(cajaX + cajaW / 2, cajaY + 21 * escala, 4.5 * escala, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = !enRojo ? '#22c55e' : '#052e16';
  if (!enRojo) { ctx.shadowColor = '#22c55e'; ctx.shadowBlur = 18; }
  ctx.beginPath();
  ctx.arc(cajaX + cajaW / 2, cajaY + 33 * escala, 4.5 * escala, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  ctx.restore();
}

// ------------------------------------------------------------
// Botella Nitro
// ------------------------------------------------------------
function dibujarBotellaNitro(x, y, escala) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(escala, escala);

  ctx.shadowColor = '#00f0ff';
  ctx.shadowBlur = 15;
  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.roundRect(-11, -32, 22, 32, 6);
  ctx.fill();

  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(-5, -40, 10, 8);
  ctx.fillStyle = '#fff';
  ctx.fillRect(-7, -22, 14, 6);

  ctx.restore();
}

// ------------------------------------------------------------
// Peaton
// ------------------------------------------------------------
function dibujarPeatonAnimado(x, y, escala, asustado) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(escala, escala);

  const paso = Math.sin(contadorFrames * (asustado ? 0.5 : 0.2)) * 7;

  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 12, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-3, -15);
  ctx.lineTo(-3 - paso, 0);
  ctx.moveTo(3, -15);
  ctx.lineTo(3 + paso, 0);
  ctx.stroke();

  ctx.fillStyle = asustado ? '#f97316' : '#00f0ff';
  ctx.beginPath();
  ctx.roundRect(-8, -32, 16, 18, 4);
  ctx.fill();

  ctx.fillStyle = '#fed7aa';
  ctx.beginPath();
  ctx.arc(0, -40, 7, 0, Math.PI * 2);
  ctx.fill();

  if (asustado) {
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 18px Arial';
    ctx.fillText('!', -3, -52);
  }

  ctx.restore();
}

// ------------------------------------------------------------
// Carro del jugador
// ------------------------------------------------------------
function dibujarCarroJugador(x, y, inclinacion) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(inclinacion);

  const reflejo = ctx.createRadialGradient(0, 48, 8, 0, 50, 72);
  reflejo.addColorStop(0, 'rgba(217, 70, 239, 0.55)');
  reflejo.addColorStop(0.6, 'rgba(0, 240, 255, 0.2)');
  reflejo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = reflejo;
  ctx.beginPath();
  ctx.ellipse(0, 50, 72, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  if (juego.nitroActivo > 0) {
    [-30, 30].forEach(ex => {
      const llama = ctx.createLinearGradient(ex, 35, ex, 70 + Math.random() * 14);
      llama.addColorStop(0, '#ffffff');
      llama.addColorStop(0.4, '#00f0ff');
      llama.addColorStop(0.8, '#d946ef');
      llama.addColorStop(1, 'rgba(217, 70, 239, 0)');
      ctx.fillStyle = llama;
      ctx.beginPath();
      ctx.moveTo(ex - 7, 35);
      ctx.lineTo(ex, 70 + Math.random() * 15);
      ctx.lineTo(ex + 7, 35);
      ctx.fill();
    });
  }

  ctx.fillStyle = '#090514';
  ctx.fillRect(-62, 18, 21, 27);
  ctx.fillRect(41, 18, 21, 27);

  const cianGrad = ctx.createLinearGradient(-60, -10, 60, 40);
  cianGrad.addColorStop(0, '#0284c7');
  cianGrad.addColorStop(0.35, '#38bdf8');
  cianGrad.addColorStop(0.5, '#bae6fd');
  cianGrad.addColorStop(0.7, '#0ea5e9');
  cianGrad.addColorStop(1, '#0369a1');
  ctx.fillStyle = cianGrad;
  ctx.beginPath();
  ctx.moveTo(-62, 36);
  ctx.lineTo(-56, 2);
  ctx.lineTo(-40, -14);
  ctx.lineTo(40, -14);
  ctx.lineTo(56, 2);
  ctx.lineTo(62, 36);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#0ea5e9';
  ctx.fillRect(-56, -18, 112, 5);
  ctx.fillStyle = '#0369a1';
  ctx.fillRect(-36, -14, 6, 8);
  ctx.fillRect(30, -14, 6, 8);

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(-34, -4);
  ctx.lineTo(-26, -13);
  ctx.lineTo(26, -13);
  ctx.lineTo(34, -4);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#e879f9';
  ctx.shadowColor = '#d946ef';
  ctx.shadowBlur = 15;
  ctx.fillRect(-30, 8, 60, 10);
  ctx.shadowBlur = 0;

  const frenando = teclas['ArrowDown'];
  ctx.fillStyle = frenando ? '#ffffff' : '#ff2a5f';
  ctx.shadowColor = '#ff2a5f';
  ctx.shadowBlur = frenando ? 25 : 10;
  ctx.fillRect(-52, 8, 18, 9);
  ctx.fillRect(34, 8, 18, 9);
  ctx.shadowBlur = 0;

  ctx.fillStyle = '#090514';
  ctx.beginPath();
  ctx.moveTo(-46, 36);
  ctx.lineTo(-36, 23);
  ctx.lineTo(36, 23);
  ctx.lineTo(46, 36);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

// ------------------------------------------------------------
// Pantalla de inicio
// ------------------------------------------------------------
function dibujarPantallaInicio() {
  ctx.save();
  ctx.fillStyle = '#090514';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#00f0ff';
  ctx.font = 'bold 28px Courier New';
  ctx.fillText('TAILGATING - GAMEBREAKERS', canvas.width / 2, canvas.height / 2 - 20);
  ctx.fillStyle = '#fff';
  ctx.font = '18px Courier New';
  ctx.fillText('Haz clic o presiona ENTER para arrancar', canvas.width / 2, canvas.height / 2 + 25);
  ctx.restore();
}

// ------------------------------------------------------------
// Ciclo principal (60 fps)
// ------------------------------------------------------------
let ultimoFrame = 0;
const INTERVALO_FRAME = 1000 / 60;

function cicloJuego(timestamp) {
  requestAnimationFrame(cicloJuego);
  if (timestamp - ultimoFrame < INTERVALO_FRAME) return;
  ultimoFrame = timestamp;

  actualizar();
  dibujar();
}

requestAnimationFrame(cicloJuego);