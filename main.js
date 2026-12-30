import * as THREE from 'three';

// ===== ESCENA Y CÁMARA =====
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87CEEB); // Cielo azul

const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    500
);
camera.position.set(0, 6, 12); // Vista detrás y arriba del vehículo

// ===== RENDERIZADOR =====
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
document.body.appendChild(renderer.domElement);

// ===== LUCES =====
const sol = new THREE.DirectionalLight(0xffffff, 1.2);
sol.position.set(15, 30, 15);
sol.castShadow = true;
sol.shadow.mapSize.width = 2048;
sol.shadow.mapSize.height = 2048;
scene.add(sol);

const luzAmbiental = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(luzAmbiental);

// ===== PISO / CALLE =====
const calleGeo = new THREE.PlaneGeometry(100, 100);
const calleMat = new THREE.MeshStandardMaterial({ 
    color: 0x3a3a3a,
    roughness: 0.9
});
const calle = new THREE.Mesh(calleGeo, calleMat);
calle.rotation.x = -Math.PI / 2;
calle.receiveShadow = true;
scene.add(calle);

// Líneas blancas en la calle
const lineaGeo = new THREE.PlaneGeometry(1.5, 8);
const lineaMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
for (let i = -40; i <= 40; i += 12) {
    const linea = new THREE.Mesh(lineaGeo, lineaMat);
    linea.rotation.x = -Math.PI / 2;
    linea.position.set(0, 0.01, -i);
    scene.add(linea);
}

// ===== VEHÍCULO =====
const vehiculoGrupo = new THREE.Group();
vehiculoGrupo.position.y = 1.2;
scene.add(vehiculoGrupo);

// Cuerpo del pesero
const cuerpoGeo = new THREE.BoxGeometry(2.2, 2, 5);
const cuerpoMat = new THREE.MeshStandardMaterial({ color: 0xff3333 });
const cuerpo = new THREE.Mesh(cuerpoGeo, cuerpoMat);
cuerpo.castShadow = true;
vehiculoGrupo.add(cuerpo);

// Techo
const techoGeo = new THREE.BoxGeometry(2.3, 0.3, 5.2);
const techoMat = new THREE.MeshStandardMaterial({ color: 0xcc0000 });
const techo = new THREE.Mesh(techoGeo, techoMat);
techo.position.y = 1.1;
techo.castShadow = true;
vehiculoGrupo.add(techo);

// Ruedas
const ruedaGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.4, 16);
const ruedaMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
ruedaGeo.rotateZ(Math.PI / 2);

const posicionesRuedas = [
    { x: -1.2, z: 1.8 },
    { x: 1.2, z: 1.8 },
    { x: -1.2, z: -1.8 },
    { x: 1.2, z: -1.8 }
];

posicionesRuedas.forEach(pos => {
    const rueda = new THREE.Mesh(ruedaGeo, ruedaMat);
    rueda.position.set(pos.x, 0.5, pos.z);
    rueda.castShadow = true;
    vehiculoGrupo.add(rueda);
});

// ===== CONTROLES =====
const teclas = {
    w: false,
    s: false,
    a: false,
    d: false
};

document.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    if (teclas.hasOwnProperty(key)) teclas[key] = true;
});

document.addEventListener('keyup', (e) => {
    const key = e.key.toLowerCase();
    if (teclas.hasOwnProperty(key)) teclas[key] = false;
});

// ===== FÍSICA Y MOVIMIENTO =====
let velocidad = 0;
const velocidadMax = 0.25;
const aceleracion = 0.008;
const friccion = 0.95;
const velocidadGiro = 0.04;

// ===== BUCLE DE ANIMACIÓN =====
function animar() {
    requestAnimationFrame(animar);

    // Acelerar y frenar
    if (teclas.w) velocidad = Math.min(velocidad + aceleracion, velocidadMax);
    else if (teclas.s) velocidad = Math.max(velocidad - aceleracion, -velocidadMax * 0.5);
    
    // Fricción
    velocidad *= friccion;

    // Girar
    if (teclas.a && Math.abs(velocidad) > 0.005) {
        vehiculoGrupo.rotation.y += velocidadGiro * (velocidad > 0 ? 1 : -1);
    }
    if (teclas.d && Math.abs(velocidad) > 0.005) {
        vehiculoGrupo.rotation.y -= velocidadGiro * (velocidad > 0 ? 1 : -1);
    }

    // Moverse hacia donde mira
    vehiculoGrupo.position.x += Math.sin(vehiculoGrupo.rotation.y) * velocidad;
    vehiculoGrupo.position.z += Math.cos(vehiculoGrupo.rotation.y) * velocidad;

    // Cámara sigue al vehículo
    const camaraDistancia = 12;
    const camaraAltura = 6;
    camera.position.x = vehiculoGrupo.position.x - Math.sin(vehiculoGrupo.rotation.y) * camaraDistancia;
    camera.position.z = vehiculoGrupo.position.z - Math.cos(vehiculoGrupo.rotation.y) * camaraDistancia;
    camera.position.y = vehiculoGrupo.position.y + camaraAltura;
    camera.lookAt(vehiculoGrupo.position.x, 2, vehiculoGrupo.position.z);

    renderer.render(scene, camera);
}

// Ajustar pantalla
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// ¡Iniciar juego!
animar();
