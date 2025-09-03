
(async function injectShell() {
  const [header, footer] = await Promise.all([
    fetch('partials/header.html').then(r=>r.text()),
    fetch('partials/footer.html').then(r=>r.text())
  ]);
  document.body.insertAdjacentHTML('afterbegin', header);
  document.body.insertAdjacentHTML('beforeend', footer);
  const y = document.getElementById('year'); if (y) y.textContent = new Date().getFullYear();
})();
const io = new IntersectionObserver((entries)=>{
  entries.forEach(e=>{
    if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
  });
}, { threshold:.15 });
window.addEventListener('DOMContentLoaded', ()=>{
  document.querySelectorAll('.reveal').forEach(el=> io.observe(el));
  if (document.getElementById('globe3d')) loadGlobe3D();
});
document.addEventListener('click', (e)=>{
  const a = e.target.closest('a[href^="#"]');
  if(!a) return;
  const el = document.querySelector(a.getAttribute('href'));
  if (!el) return;
  e.preventDefault();
  el.scrollIntoView({behavior:'smooth', block:'start'});
});
function loadGlobe3D(){
  const container = document.getElementById('globe3d');
  const w = container.clientWidth, h = container.clientHeight;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, w/h, 0.1, 1000);
  camera.position.set(0, 0, 6);
  const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true });
  renderer.setSize(w, h);
  container.appendChild(renderer.domElement);
  const light = new THREE.AmbientLight(0xffffff, 0.8);
  scene.add(light);
  const dlight = new THREE.DirectionalLight(0xffffff, .8);
  dlight.position.set(5,5,5);
  scene.add(dlight);
  const loader = new THREE.TextureLoader();
  const texture = loader.load('https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg', ()=>renderer.render(scene,camera));
  const geometry = new THREE.SphereGeometry(2, 64, 64);
  const material = new THREE.MeshPhongMaterial({ map: texture, shininess: 10 });
  const globe = new THREE.Mesh(geometry, material);
  scene.add(globe);



  const textCanvas=document.createElement('canvas');
  textCanvas.width=512;textCanvas.height=256;
  const ctx=textCanvas.getContext('2d');
  ctx.fillStyle='white';ctx.font='bold 42px Arial';ctx.textAlign='center';
  ctx.fillText('Continent Consultant ',256,130);
  const textTexture=new THREE.CanvasTexture(textCanvas);
  const textMat=new THREE.SpriteMaterial({map:textTexture,transparent:true});
  const sprite=new THREE.Sprite(textMat);
  sprite.scale.set(4,2,1);sprite.position.set(0,0,2.2);
  scene.add(sprite);


  
  const amGeo = new THREE.SphereGeometry(2.06, 64, 64);
  const amMat = new THREE.MeshBasicMaterial({ color: 0x6be3ff, transparent:true, opacity:.12 });
  const glow = new THREE.Mesh(amGeo, amMat);
  scene.add(glow);
  const starsGeo = new THREE.BufferGeometry();
  const starCount = 800;
  const positions = new Float32Array(starCount*3);
  for(let i=0;i<starCount;i++){
    positions[i*3] = (Math.random()-0.5)*50;
    positions[i*3+1] = (Math.random()-0.5)*50;
    positions[i*3+2] = (Math.random()-0.5)*50;
  }
  starsGeo.setAttribute('position', new THREE.BufferAttribute(positions,3));
  const stars = new THREE.Points(starsGeo, new THREE.PointsMaterial({ size:0.06 }));
  scene.add(stars);
  function animate(){
    requestAnimationFrame(animate);
    globe.rotation.y += 0.0018;
    stars.rotation.y += 0.0006;
    renderer.render(scene, camera);
  }
  animate();
  new ResizeObserver(()=>{
    const w = container.clientWidth, h = container.clientHeight;
    renderer.setSize(w,h);
    camera.aspect = w/h;
    camera.updateProjectionMatrix();
  }).observe(container);
}

