import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0c10);

const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.1, 100);
camera.position.set(5.8, 4.8, 7.2);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

scene.add(new THREE.AmbientLight(0xffffff, 0.8));
const l1 = new THREE.DirectionalLight(0xffffff, 2.2);
l1.position.set(5, 9, 6);
scene.add(l1);
const l2 = new THREE.DirectionalLight(0x00f0ff, 1.1);
l2.position.set(-6, -4, -5);
scene.add(l2);

function chipTex(bg, t1, t2, fg = '#d8dee9') {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = 10; ctx.strokeRect(12, 12, 488, 488);
  ctx.fillStyle = fg; ctx.font = 'bold 48px monospace'; ctx.fillText(t1, 40, 190);
  ctx.fillStyle = '#9aa5b1'; ctx.font = '32px monospace'; ctx.fillText(t2, 40, 260);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const ssdGroup = new THREE.Group();
ssdGroup.name = 'Seagate_FireCuda_520_Cyberpunk_2077';
scene.add(ssdGroup);

// 1. PCB & Composants internes
const pcbGroup = new THREE.Group();
pcbGroup.name = 'PCB_Assembly';
ssdGroup.add(pcbGroup);

const pcb = new THREE.Mesh(
  new THREE.BoxGeometry(8.0, 0.08, 2.2),
  new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.4, metalness: 0.35 })
);
pcb.name = 'PCB_Board';
pcbGroup.add(pcb);

const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.25, metalness: 0.9 });
const pins = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.09, 1.82), goldMat);
pins.name = 'MKey_Connector';
pins.position.set(-4.05, 0, 0);
pcbGroup.add(pins);

const phison = new THREE.Mesh(
  new THREE.BoxGeometry(1.15, 0.11, 1.15),
  new THREE.MeshStandardMaterial({ map: chipTex('#2c3038', 'PHISON', 'PS5016-E16', '#fcee09'), roughness: 0.28, metalness: 0.85 })
);
phison.name = 'Phison_PS5016_E16';
phison.position.set(-2.55, 0.095, 0);
pcbGroup.add(phison);

const dram = new THREE.Mesh(
  new THREE.BoxGeometry(0.75, 0.09, 1.05),
  new THREE.MeshStandardMaterial({ map: chipTex('#181a1f', 'DDR4', 'DRAM CACHE'), roughness: 0.45 })
);
dram.name = 'DRAM_Cache';
dram.position.set(-1.35, 0.085, 0);
pcbGroup.add(dram);

const nandMat = new THREE.MeshStandardMaterial({ map: chipTex('#17191e', '3D TLC', 'NAND 512GB'), roughness: 0.42 });
[0.25, 2.15].forEach((x, idx) => {
  const nand = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.10, 1.25), nandMat);
  nand.name = `NAND_Flash_${idx + 1}`;
  nand.position.set(x, 0.09, 0);
  pcbGroup.add(nand);
});

// 2. Pad thermique bleu
const thermalPad = new THREE.Mesh(
  new THREE.BoxGeometry(6.6, 0.06, 1.85),
  new THREE.MeshStandardMaterial({ color: 0x1e88e5, roughness: 0.75 })
);
thermalPad.name = 'Thermal_Pad';
thermalPad.position.set(-0.1, 0.18, 0);
ssdGroup.add(thermalPad);

// 3. Dissipateur jaune supérieur + RGB
const topHeat = new THREE.Group();
topHeat.name = 'Top_Heatsink_Assembly';
ssdGroup.add(topHeat);

const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfcee09, roughness: 0.32, metalness: 0.25 });
const body = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.72, 2.26), yellowMat);
body.name = 'Heatsink_Yellow_Body';
body.position.set(0.15, 0.56, 0);
topHeat.add(body);

for (let x = -3.1; x <= 3.3; x += 0.32) {
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 2.28), yellowMat);
  fin.position.set(x, 1.05, 0);
  topHeat.add(fin);
}

const pCanvas = document.createElement('canvas');
pCanvas.width = 1024; pCanvas.height = 256;
const pCtx = pCanvas.getContext('2d');
pCtx.fillStyle = '#141518'; pCtx.fillRect(0, 0, 1024, 256);
pCtx.strokeStyle = '#fcee09'; pCtx.lineWidth = 8; pCtx.strokeRect(10, 10, 1004, 236);
pCtx.fillStyle = '#fcee09'; pCtx.font = 'bold 54px sans-serif'; pCtx.fillText('SEAGATE  //  FIRECUDA 520', 45, 110);
pCtx.fillStyle = '#00f0ff'; pCtx.font = 'bold 38px monospace'; pCtx.fillText('CYBERPUNK 2077 LIMITED EDITION', 45, 185);
const labelTex = new THREE.CanvasTexture(pCanvas);
labelTex.colorSpace = THREE.SRGBColorSpace;

const topPlate = new THREE.Mesh(
  new THREE.BoxGeometry(6.4, 0.08, 1.5),
  new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.35 })
);
topPlate.name = 'Cyberpunk_Top_Plate';
topPlate.position.set(0.15, 1.24, 0);
topHeat.add(topPlate);

const rgbMat = new THREE.MeshStandardMaterial({ color: 0x00f0ff, emissive: 0x00f0ff, emissiveIntensity: 2.2 });
const rgb1 = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.14, 0.08), rgbMat);
rgb1.name = 'RGB_Strip_Front';
rgb1.position.set(0.15, 0.65, 1.14);
topHeat.add(rgb1);
const rgb2 = rgb1.clone();
rgb2.name = 'RGB_Strip_Back';
rgb2.position.z = -1.14;
topHeat.add(rgb2);

// 4. Plaque de base inférieure
const bottomPlate = new THREE.Mesh(
  new THREE.BoxGeometry(7.2, 0.22, 2.26),
  new THREE.MeshStandardMaterial({ color: 0x1a1c20, roughness: 0.5, metalness: 0.75 })
);
bottomPlate.name = 'Bottom_Backplate';
bottomPlate.position.set(0.15, -0.15, 0);
ssdGroup.add(bottomPlate);

const grid = new THREE.GridHelper(16, 16, 0xfcee09, 0x1e222d);
grid.position.y = -2.2;
scene.add(grid);

// Export GLTF / GLB
const exporter = new GLTFExporter();
function exportModel(binary) {
  const rotY = ssdGroup.rotation.y;
  ssdGroup.rotation.y = 0;
  exporter.parse(ssdGroup, (res) => {
    ssdGroup.rotation.y = rotY;
    const blob = res instanceof ArrayBuffer
      ? new Blob([res], { type: 'application/octet-stream' })
      : new Blob([JSON.stringify(res, null, 2)], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = binary ? 'firecuda-520-cyberpunk.glb' : 'firecuda-520-cyberpunk.gltf';
    a.click();
    URL.revokeObjectURL(a.href);
  }, console.error, { binary });
}
document.getElementById('exportGlb').onclick = () => exportModel(true);
document.getElementById('exportGltf').onclick = () => exportModel(false);

// Contrôles & Animation
let autoSpin = true, isExploded = false, targetExp = 0, currExp = 0;
const slider = document.getElementById('explodeSlider');
const rgbSelect = document.getElementById('rgbMode');

document.getElementById('toggleExplode').onclick = () => {
  isExploded = !isExploded;
  targetExp = isExploded ? 1 : 0;
};
slider.oninput = (e) => {
  targetExp = parseFloat(e.target.value);
  isExploded = targetExp > 0.5;
};
document.getElementById('toggleSpin').onclick = () => { autoSpin = !autoSpin; };

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();
  if (autoSpin) ssdGroup.rotation.y = t * 0.4;

  currExp += (targetExp - currExp) * 0.08;
  if (Math.abs(targetExp - currExp) > 0.001) slider.value = currExp.toFixed(2);

  topHeat.position.y = currExp * 2.1;
  thermalPad.position.y = 0.18 + currExp * 0.95;
  bottomPlate.position.y = -0.15 - currExp * 1.35;

  if (rgbSelect.value === 'rainbow') {
    const h = (t * 0.25) % 1;
    rgbMat.color.setHSL(h, 1, 0.5); rgbMat.emissive.setHSL(h, 1, 0.5);
  } else if (rgbSelect.value === 'cyber') {
    const m = (Math.sin(t * 2.5) + 1) * 0.5;
    rgbMat.color.setRGB(m, 1 - m * 0.85, 1); rgbMat.emissive.setRGB(m, 1 - m * 0.85, 1);
  } else {
    rgbMat.color.setHex(0xfcee09); rgbMat.emissive.setHex(0xfcee09);
  }

  controls.update();
  renderer.render(scene, camera);
}

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
animate();
