// ====== 2D (SBS viewer) ======
const viewer = document.getElementById('viewer');
const left   = document.getElementById('left');
const right  = document.getElementById('right');

const btnSBS = document.getElementById('btnSBS');
const btnTwo = document.getElementById('btnTwo');
const sbsInputs = document.getElementById('sbsInputs');
const twoInputs = document.getElementById('twoInputs');

const fileSBS = document.getElementById('fileSBS');
const fileL   = document.getElementById('fileL');
const fileR   = document.getElementById('fileR');

const btnDemoSBS = document.getElementById('btnDemoSBS');
const btnDemoTwo = document.getElementById('btnDemoTwo');

const zoom = document.getElementById('zoom');
const gap  = document.getElementById('gap');
const offX = document.getElementById('offX');
const offY = document.getElementById('offY');
const rotation = document.getElementById('rotation');
const flipH = document.getElementById('flipH');
const flipV = document.getElementById('flipV');
const swapEyes = document.getElementById('swapEyes');

const zoomVal = document.getElementById('zoomVal');
const gapVal  = document.getElementById('gapVal');
const offXVal = document.getElementById('offXVal');
const offYVal = document.getElementById('offYVal');

const btnFullscreen = document.getElementById('btnFullscreen');
const btnHideUI = document.getElementById('btnHideUI');
const btnShowUI = document.getElementById('btnShowUI');
const btnCloseUI = document.getElementById('btnCloseUI');
const ui = document.getElementById('ui');

// Auto-fit
const autoFitChk    = document.getElementById('autoFit') || { checked: true };
const btnAutoFitNow = document.getElementById('btnAutoFitNow');

let mode = 'sbs'; // 'sbs' | 'two'
let srcSBS = null, srcL = null, srcR = null;

// IMÁGENES EN MEMORIA (para construir texturas fiables)
let imgSBS = null, imgL = null, imgR = null;

function applySBS(url){
  srcSBS = url; srcL = srcR = null;
  left.className = 'eye sbs left';
  right.className = 'eye sbs right';
  left.style.backgroundImage  = `url("${url}")`;
  right.style.backgroundImage = `url("${url}")`;

  // Cargar en objeto Image para VR
  const im = new Image();
  im.crossOrigin = 'anonymous';
  im.onload = ()=>{ imgSBS = im; xrRefresh({autoFit:true, force:true}); };
  im.src = url;
}
function applyTwo(urlL, urlR){
  srcSBS = null; srcL = urlL; srcR = urlR;
  left.className = 'eye'; right.className = 'eye';
  left.style.backgroundImage  = `url("${urlL}")`;
  right.style.backgroundImage = `url("${urlR}")`;

  const il = new Image(); const ir = new Image();
  il.crossOrigin = ir.crossOrigin = 'anonymous';
  let loaded = 0;
  il.onload = ()=>{ imgL = il; if(++loaded>=1) xrRefresh({autoFit:true, force:true}); };
  ir.onload = ()=>{ imgR = ir; if(++loaded>=1) xrRefresh({autoFit:true, force:true}); };
  il.src = urlL; ir.src = urlR;
}

// Cambiar modo
btnSBS.addEventListener('click', () => {
  mode='sbs';
  btnSBS.classList.remove('btn-ghost'); btnTwo.classList.add('btn-ghost');
  sbsInputs.hidden=false; twoInputs.hidden=true;
  imgL = imgR = null; srcL = srcR = null;
  if (srcSBS) applySBS(srcSBS);
  xrRefresh({autoFit:true});
});
btnTwo.addEventListener('click', () => {
  mode='two';
  btnTwo.classList.remove('btn-ghost'); btnSBS.classList.add('btn-ghost');
  sbsInputs.hidden=true; twoInputs.hidden=false;
  imgSBS = null; srcSBS = null;
  if (srcL && srcR) applyTwo(srcL, srcR);
  xrRefresh({autoFit:true});
});

// Carga/demos
fileSBS.addEventListener('change', e => {
  const f=e.target.files?.[0]; if(!f) return;
  applySBS(URL.createObjectURL(f));
});
fileL.addEventListener('change', e => {
  const f=e.target.files?.[0]; if(!f) return;
  const url = URL.createObjectURL(f);
  srcL = url;
  const il = new Image();
  il.crossOrigin='anonymous';
  il.onload = ()=>{ imgL = il; if (srcL && srcR && imgR) applyTwo(srcL, srcR); xrRefresh({autoFit:true, force:true}); };
  il.src = url;
});
fileR.addEventListener('change', e => {
  const f=e.target.files?.[0]; if(!f) return;
  const url = URL.createObjectURL(f);
  srcR = url;
  const ir = new Image();
  ir.crossOrigin='anonymous';
  ir.onload = ()=>{ imgR = ir; if (srcL && srcR && imgL) applyTwo(srcL, srcR); xrRefresh({autoFit:true, force:true}); };
  ir.src = url;
});
btnDemoSBS.addEventListener('click', ()=>{ applySBS('sbs.jpg'); });
btnDemoTwo.addEventListener('click', ()=>{ applyTwo('left.jpg','right.jpg'); });

// Ajustes 2D
function updateUIValues(){
  zoomVal.textContent = Number(zoom.value).toFixed(2);
  gapVal.textContent  = gap.value;
  offXVal.textContent = offX.value;
  offYVal.textContent = offY.value;
}
function buildTransform(){
  const s = parseFloat(zoom.value);
  const rot = parseInt(rotation.value,10);
  const sx = (flipH.checked?-1:1) * s;
  const sy = (flipV.checked?-1:1) * s;
  const ox = parseInt(offX.value,10);
  const oy = parseInt(offY.value,10);
  return `translate(${ox}px, ${oy}px) rotate(${rot}deg) scale(${sx}, ${sy})`;
}
function applyTransforms2D(){
  updateUIValues();
  const g=parseInt(gap.value,10);
  left.style.paddingRight = g+'px';
  right.style.paddingLeft = g+'px';
  const t=buildTransform(); left.style.transform=t; right.style.transform=t;
  if (swapEyes.checked){ left.style.zIndex=1; right.style.zIndex=0; }
  else { left.style.zIndex=0; right.style.zIndex=1; }
}
[zoom,gap,offX,offY,rotation,flipH,flipV,swapEyes].forEach(el =>
  el.addEventListener('input', ()=>{ applyTransforms2D(); xrRefresh(); })
);

// UI básica
btnFullscreen.addEventListener('click', () => {
  const el=document.documentElement;
  if (!document.fullscreenElement) el.requestFullscreen?.(); else document.exitFullscreen?.();
});
function hideUI(){ ui.style.display='none'; btnShowUI.hidden=false; }
function showUI(){ ui.style.display=''; btnShowUI.hidden=true; }
function toggleUI(){ (ui.style.display==='none')?showUI():hideUI(); }
btnHideUI.addEventListener('click', hideUI);
btnCloseUI.addEventListener('click', hideUI);
btnShowUI.addEventListener('click', showUI);
let lastTap=0;
viewer.addEventListener('touchend', ()=>{ const n=Date.now(); if(n-lastTap<350) toggleUI(); lastTap=n; });
viewer.addEventListener('dblclick', toggleUI);

applyTransforms2D();


// ====== VR (WebXR) ======
import * as THREE from 'three';
import { VRButton } from 'three/addons/webxr/VRButton.js';

const xrCanvas = document.getElementById('xrCanvas');
const btnEnterVR = document.getElementById('btnEnterVR');
const btnExitVR  = document.getElementById('btnExitVR');
const xrHud = document.getElementById('xrHud');
const xrExitMobile = document.getElementById('xrExitMobile');

const renderer = new THREE.WebGLRenderer({ canvas: xrCanvas, antialias:true, alpha:false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.xr.enabled = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(74, window.innerWidth/window.innerHeight, 0.01, 100);
camera.position.set(0,1.55,0);
scene.add(camera);

// Planos por ojo
const planeGeom = new THREE.PlaneGeometry(1, 1);
const matL = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped:false, depthTest:false });
const matR = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped:false, depthTest:false });
const meshL = new THREE.Mesh(planeGeom, matL);
const meshR = new THREE.Mesh(planeGeom, matR);

// Distancia/capas
const baseDistance = 0.95;
meshL.position.set(-0.001, 1.55, -baseDistance);
meshR.position.set( 0.001, 1.55, -baseDistance);
meshL.layers.set(1); meshR.layers.set(2);

// Mantener visibles (evita pantalla negra)
meshL.visible = true; 
meshR.visible = true;

scene.add(meshL, meshR);

// Aspecto por ojo
let eyeAspect = 1;

// Construir textura desde un <img>
function texFromImage(image){
  const t = new THREE.Texture(image);
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  t.center.set(0.5,0.5);
  t.wrapS = THREE.ClampToEdgeWrapping;
  t.wrapT = THREE.ClampToEdgeWrapping;
  t.minFilter = THREE.LinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = false;
  return t;
}

// Crear map para media SBS (L o R) desde UNA imagen
const SAFE = 0.002; // recorte de seguridad
function texFromSBS(image, which, {rotDeg=0, flipH=false, flipV=false}){
  const t = texFromImage(image);
  const w = image.naturalWidth || image.width || 1;
  const h = image.naturalHeight || image.height || 1;
  eyeAspect = (w*0.5)/h;

  t.rotation = THREE.MathUtils.degToRad(rotDeg);

  const half = 0.5 - SAFE*2;
  let ox = (which==='L') ? (0.0 + SAFE) : (0.5 + SAFE);
  let sx = half;
  if (flipH){ sx = -half; ox = ox + half; }
  const sy = (flipV?-1:1);

  t.repeat.set(sx, sy);
  t.offset.set(ox, 0);
  return t;
}

// Crear map completo (imagen simple)
function texFromSingle(image, {rotDeg=0, flipH=false, flipV=false}){
  const t = texFromImage(image);
  const w = image.naturalWidth || image.width || 1;
  const h = image.naturalHeight || image.height || 1;
  eyeAspect = w/h;

  t.rotation = THREE.MathUtils.degToRad(rotDeg);
  const sx = (flipH?-1:1);
  const sy = (flipV?-1:1);
  t.repeat.set(sx, sy);
  t.offset.set(0, 0);
  return t;
}

// Materiales (duplica si falta un ojo)
function updateXRMaterials(){
  if (matL.map){ matL.map.dispose?.(); matL.map=null; }
  if (matR.map){ matR.map.dispose?.(); matR.map=null; }

  const common = {
    rotDeg: parseInt(rotation.value,10),
    flipH:  flipH.checked,
    flipV:  flipV.checked
  };

  if (mode==='sbs' && imgSBS){
    const tL = texFromSBS(imgSBS, 'L', common);
    const tR = texFromSBS(imgSBS, 'R', common);
    matL.map = swapEyes.checked ? tR : tL;
    matR.map = swapEyes.checked ? tL : tR;

  } else if (mode==='two'){
    let tL = imgL ? texFromSingle(imgL, common) : null;
    let tR = imgR ? texFromSingle(imgR, common) : null;
    if (!tL && tR) tL = tR;     // duplica si falta
    if (!tR && tL) tR = tL;
    if (tL && tR){
      matL.map = swapEyes.checked ? tR : tL;
      matR.map = swapEyes.checked ? tL : tR;
    }
  }

  matL.needsUpdate = true; 
  matR.needsUpdate = true;
}

// Auto-ajuste (llenar alto ~92%)
function autoFitZoom(){
  const fovRad = THREE.MathUtils.degToRad(camera.fov);
  const visibleH = 2 * baseDistance * Math.tan(fovRad/2);
  const target = visibleH * 0.92;
  zoom.value = target.toFixed(2);
  updateUIValues();
}
if (btnAutoFitNow) btnAutoFitNow.addEventListener('click', ()=>{ autoFitZoom(); applyTransformsXR(); });

// Transformaciones VR
function applyTransformsXR(){
  const s = parseFloat(zoom.value);
  meshL.scale.set(eyeAspect*s, 1*s, 1);
  meshR.scale.set(eyeAspect*s, 1*s, 1);

  const px = parseInt(gap.value,10);
  const sep = (px/80) * 0.12;
  meshL.position.x = -sep/2;
  meshR.position.x =  sep/2;
}

// Refrescar si VR activo (o forzar)
function xrRefresh({autoFit=false, force=false} = {}){
  applyTransforms2D();
  if (renderer.xr.isPresenting || force){
    updateXRMaterials();
    if (autoFit && autoFitChk.checked) autoFitZoom();
    applyTransformsXR();
  }
}

// Resize
window.addEventListener('resize', ()=>{
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  if (renderer.xr.isPresenting && autoFitChk.checked){ autoFitZoom(); applyTransformsXR(); }
});

// Terminar sesión
function onXREnd(){
  showUI();
  xrCanvas.style.display='none';
  btnExitVR.hidden=true;
  btnEnterVR.disabled=false;
  if (xrHud) xrHud.hidden=true;
}
async function exitVR(){
  try{ const s=renderer.xr.getSession?.(); if(s) await s.end(); }
  catch(e){ console.warn(e); }
  finally{ onXREnd(); }
}

// Entrar a VR
btnEnterVR.addEventListener('click', async ()=>{
  try{
    // Si no hay imagen aún, intenta usar lo que esté en 2D (por si se cargó antes)
    // (Las funciones applySBS/applyTwo ya dejaron imgSBS/imgL/imgR)
    updateXRMaterials();
    if (autoFitChk.checked) autoFitZoom();
    applyTransformsXR();

    xrCanvas.style.display='block';

    // Botón WebXR oculto
    const vrBtn = VRButton.createButton(renderer);
    vrBtn.style.display='none'; document.body.appendChild(vrBtn);

    const session = await navigator.xr.requestSession('immersive-vr', {
      optionalFeatures: ['local-floor','layers','dom-overlay'],
      domOverlay: { root: document.body }
    });
    await renderer.xr.setSession(session);

    // Capas por ojo
    const xrCam = renderer.xr.getCamera(camera);
    if (xrCam && xrCam.isArrayCamera && xrCam.cameras?.length===2){
      xrCam.cameras[0].layers.enable(1);
      xrCam.cameras[1].layers.enable(2);
    }

    // Refrescos extra por si la imagen acaba de cargar
    updateXRMaterials(); applyTransformsXR();
    setTimeout(()=>{ updateXRMaterials(); applyTransformsXR(); }, 180);

    hideUI();
    btnExitVR.hidden=false;
    btnEnterVR.disabled=true;
    if (xrHud) xrHud.hidden=false;

    session.addEventListener('end', onXREnd);
  }catch(err){
    alert('WebXR no disponible (usa HTTPS + Chrome Android).');
    console.error(err);
    onXREnd();
  }
});

// Salir de VR
btnExitVR.addEventListener('click', exitVR);
if (xrExitMobile) xrExitMobile.addEventListener('click', exitVR);
window.addEventListener('keydown', (e)=>{ if (e.key.toLowerCase()==='x') exitVR(); });

// Render loop
renderer.setAnimationLoop(()=>{ renderer.render(scene, camera); });

// Copyright dinámico
const y=document.getElementById('yearNow'); if(y) y.textContent=new Date().getFullYear();
