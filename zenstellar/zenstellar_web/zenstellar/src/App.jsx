import React, {useEffect, useMemo, useRef, useState} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {ArrowDown, ArrowUpRight, Compass, Globe2, Menu, Play, Search, Sparkles, Telescope, Volume2, X} from 'lucide-react';
import {planets, stars, wonders} from './data';

const AU_KM=149597870.7, C_KM_S=299792.458;
const fmt=n=>new Intl.NumberFormat('en-US',{maximumFractionDigits:0}).format(n);
function distanceEarthAU(p, date=new Date()) {
  // Approximate circular-orbit model. It is intentionally labelled approximate.
  const periods=[88,225,365.25,687,4332.6,10759,30688,60182];
  const phase=[0,1.1,2.1,3.4,1.7,2.4,4.3,5.2];
  const days=(date.getTime()-Date.UTC(2000,0,1))/86400000;
  const earthA=2*Math.PI*days/365.25;
  const pA=2*Math.PI*days/periods[planets.indexOf(p)]+phase[planets.indexOf(p)];
  const x=p.au*Math.cos(pA)-Math.cos(earthA), y=p.au*Math.sin(pA)-Math.sin(earthA);
  return Math.sqrt(x*x+y*y);
}
function SolarScene({selected,onSelect,wide=false}) {
 const mount=useRef(null), api=useRef(null);
 useEffect(()=>{
  const el=mount.current; if(!el)return;
  const scene=new THREE.Scene(); scene.background=new THREE.Color('#050713');
  scene.fog=new THREE.FogExp2('#050713',.0018);
  const camera=new THREE.PerspectiveCamera(48,el.clientWidth/el.clientHeight,.1,4000); camera.position.set(0,125,245);
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false}); renderer.setPixelRatio(Math.min(devicePixelRatio,2)); renderer.setSize(el.clientWidth,el.clientHeight); renderer.outputColorSpace=THREE.SRGBColorSpace; el.appendChild(renderer.domElement);
  const controls=new OrbitControls(camera,renderer.domElement); controls.enableDamping=true; controls.minDistance=24; controls.maxDistance=900;
  scene.add(new THREE.AmbientLight(0xffffff,1.15)); const sunLight=new THREE.PointLight(0xffe3ad,2600,1800); scene.add(sunLight);
  const sun=new THREE.Mesh(new THREE.SphereGeometry(10,48,48),new THREE.MeshBasicMaterial({color:0xffc66e})); scene.add(sun);
  const glow=new THREE.Mesh(new THREE.SphereGeometry(13,32,32),new THREE.MeshBasicMaterial({color:0xffa53c,transparent:true,opacity:.12})); scene.add(glow);
  const starsGeo=new THREE.BufferGeometry(), arr=[]; for(let i=0;i<7000;i++){const r=700*Math.random(), a=Math.random()*Math.PI*2, z=(Math.random()-.5)*700; arr.push(Math.cos(a)*r,z,Math.sin(a)*r);}
  starsGeo.setAttribute('position',new THREE.Float32BufferAttribute(arr,3)); scene.add(new THREE.Points(starsGeo,new THREE.PointsMaterial({color:0xb9c9ff,size:1.5,transparent:true,opacity:.85})));
  const meshes=[];
  const textureLoader = new THREE.TextureLoader();

const textureFiles = {
  Mercury: 'mercury.jpg',
  Venus: 'venus.jpg',
  Earth: 'earth.jpg',
  Mars: 'mars.jpg',
  Jupiter: 'jupiter.jpg',
  Saturn: 'saturn.jpg',
  Uranus: 'uranus.jpg',
  Neptune: 'neptune.jpg'
};
  planets.forEach((p,i)=>{
   const radius=[1.6,2.7,2.9,2.1,7.5,6.5,4.8,4.6][i], orbit=22+Math.pow(i+1,1.48)*12;
   const geo=new THREE.BufferGeometry(), pts=[]; for(let k=0;k<=256;k++){let a=k/256*Math.PI*2;pts.push(Math.cos(a)*orbit,0,Math.sin(a)*orbit);}
   geo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3)); scene.add(new THREE.LineLoop(geo,new THREE.LineBasicMaterial({color:0x52617f,transparent:true,opacity:.38})));
   const texture = textureLoader.load(`/textures/${textureFiles[p.name]}`);
texture.colorSpace = THREE.SRGBColorSpace;

const mat = new THREE.MeshStandardMaterial({
  map: texture,
  roughness: 0.88,
  metalness: 0.02
});

const mesh = new THREE.Mesh(
  new THREE.SphereGeometry(radius, 64, 48),
  mat
);
   if (p.name === 'Saturn') {
  const ringTexture = textureLoader.load('/textures/saturn-ring.png');
  ringTexture.colorSpace = THREE.SRGBColorSpace;

  const ringMaterial = new THREE.MeshBasicMaterial({
    map: ringTexture,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.9,
    alphaTest: 0.08
  });

  const ring = new THREE.Mesh(
    new THREE.RingGeometry(radius * 1.25, radius * 2.1, 128),
    ringMaterial
  );

  ring.rotation.x = -Math.PI / 2.25;
  mesh.add(ring);
}
   mesh.position.set(Math.cos(i*1.4)*orbit,0,Math.sin(i*1.4)*orbit);
   mesh.userData = {planet: p};
   scene.add(mesh);
   meshes.push(mesh);
  });
  const ray=new THREE.Raycaster(), pointer=new THREE.Vector2();
  const click=e=>{const r=renderer.domElement.getBoundingClientRect();pointer.x=((e.clientX-r.left)/r.width)*2-1;pointer.y=-((e.clientY-r.top)/r.height)*2+1;ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(meshes)[0];if(hit)onSelect(hit.object.userData.planet.name);};
  renderer.domElement.addEventListener('click',click);
  let frame; const animate=()=>{frame=requestAnimationFrame(animate);sun.rotation.y+=.001;meshes.forEach((m,i)=>{m.rotation.y+=.002+i*.0003;});controls.update();renderer.render(scene,camera);}; animate();
  const resize=()=>{camera.aspect=el.clientWidth/el.clientHeight;camera.updateProjectionMatrix();renderer.setSize(el.clientWidth,el.clientHeight);}; const ro=new ResizeObserver(resize);ro.observe(el);
  api.current={camera,controls,meshes};
  return()=>{cancelAnimationFrame(frame);ro.disconnect();renderer.domElement.removeEventListener('click',click);controls.dispose();renderer.dispose();el.removeChild(renderer.domElement);scene.traverse(o=>{o.geometry?.dispose?.();if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose();}});};
 },[]);
 useEffect(()=>{const p=planets.find(x=>x.name===selected), m=api.current?.meshes.find(x=>x.userData.planet.name===selected);if(p&&m&&api.current){const target=m.position.clone();api.current.controls.target.copy(target);api.current.camera.position.copy(target.clone().add(new THREE.Vector3(0,18,32)));}},[selected]);
 return <div className={`solar-canvas ${wide?'wide':''}`} ref={mount}><div className="canvas-hint"><Compass size={14}/> Drag to orbit · Scroll to zoom · Select a planet</div></div>;
}
function App(){
 const [active,setActive]=useState('Explore'),[selected,setSelected]=useState('Saturn'),[observer,setObserver]=useState('Saturn'),[target,setTarget]=useState('Earth'),[fact,setFact]=useState(0),[query,setQuery]=useState(''),[satellites,setSatellites]=useState([]),[satStatus,setSatStatus]=useState('Not loaded'),[satUpdated,setSatUpdated]=useState('');
 const planet=planets.find(p=>p.name===selected);
 const perspective=useMemo(()=>{const a=planets.find(p=>p.name===observer),b=planets.find(p=>p.name===target);if(!a||!b)return null;const separation=Math.abs(a.au-b.au);const km=separation*AU_KM;return {km,minutes:km/C_KM_S/60};},[observer,target]);
 const searched=[...planets.map(p=>({name:p.name,kind:'Planet'})),...stars.map(s=>({name:s.name,kind:'Star'})),{name:'Sagittarius A*',kind:'Black hole'},{name:'Andromeda Galaxy',kind:'Galaxy'},{name:'International Space Station',kind:'Satellite'}].filter(x=>x.name.toLowerCase().includes(query.toLowerCase()));
 async function loadSatellites(){setSatStatus('Fetching current orbital elements…');try{const res=await fetch('https://celestrak.org/NORAD/elements/gp.php?GROUP=stations&FORMAT=json');if(!res.ok)throw new Error('CelesTrak request failed');const data=await res.json();setSatellites(data.slice(0,12));setSatUpdated(new Date().toLocaleString());setSatStatus('Live orbital elements loaded');}catch(e){setSatStatus('Could not retrieve live data. Check connection or try again later.');}}
 const nav=['Explore','Planets','Cosmic Viewpoint','Satellites','Black Holes','Cosmic Wonder','Cinema & Sound'];
 return <div className="app">
  <header className="topbar"><a className="brand" href="#"><span className="brand-mark">✦</span> ZENSTELLAR</a><nav>{nav.map(n=><button className={active===n?'nav active':'nav'} key={n} onClick={()=>setActive(n)}>{n}</button>)}</nav><button className="icon-button" onClick={()=>document.getElementById('search').focus()}><Search size={18}/></button></header>
  <main>
   <section className="hero">
    <div className="hero-copy"><div className="eyebrow"><Sparkles size={14}/> A WINDOW INTO THE INFINITE</div><h1>The universe is<br/><em>yours to explore.</em></h1><p>Travel through planets, stars and distant cosmic wonders. Discover not just what is out there, but how vast it truly is.</p>
     <div className="search-wrap"><Search size={18}/><input id="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search planets, stars, missions, mysteries…"/>{query&&<button onClick={()=>setQuery('')}><X size={16}/></button>}</div>
     {query&&<div className="search-results">{searched.slice(0,6).map(x=><button key={x.name} onClick={()=>{if(planets.some(p=>p.name===x.name)){setSelected(x.name);setActive('Planets')}else setActive(x.kind==='Satellite'?'Satellites':'Cosmic Wonder');setQuery('')}}>{x.name}<small>{x.kind}</small></button>)}</div>}
     <button className="primary" onClick={()=>{setActive('Explore');document.getElementById('universe').scrollIntoView({behavior:'smooth'})}}>Begin exploring <ArrowDown size={16}/></button>
    </div><div className="hero-orb"><div className="orbit orbit-a"></div><div className="orbit orbit-b"></div><div className="orb-core"></div><span className="orb-caption">OUR PLACE IN THE COSMOS</span></div>
   </section>
   <section className="section" id="universe"><div className="section-heading"><div><div className="eyebrow">01 / EXPLORE</div><h2>A universe in motion</h2><p>Choose a world. Rotate the scene. Follow your curiosity.</p></div><span className="tag">ILLUSTRATIVE 3D MODEL</span></div>
    <div className="scene-shell"><SolarScene selected={selected} onSelect={n=>{setSelected(n);setActive('Planets')}}/><div className="planet-rail">{planets.map(p=><button key={p.name} className={selected===p.name?'selected':''} onClick={()=>setSelected(p.name)}><i style={{background:p.color}}/>{p.name}</button>)}</div></div>
   </section>
   <section className="section detail-grid"><div><div className="eyebrow">02 / PLANET DOSSIER</div><h2>{planet.name}</h2><p className="muted">{planet.type} · Solar System</p><p className="lead">{planet.fact}</p><div className="stats">{[['Confirmed moons*',planet.moons],['Diameter',`${fmt(planet.diameter)} km`],['Distance from Sun',`${planet.au} AU`],['Orbital period',planet.year],['Rotation period',planet.day],['Temperature',planet.temp],['Atmosphere',planet.atmosphere],['Light from Sun',`${(planet.au*8.3167).toFixed(1)} minutes`]].map(([k,v])=><div className="stat" key={k}><small>{k}</small><strong>{v}</strong></div>)}</div><small className="footnote">*Moon counts can change as new objects are confirmed. Verify current counts against a dated astronomical source before publication.</small></div>
    <div className="planet-art"><div className="planet-large" style={{'--planet':planet.color}}></div><div className="art-label">CELESTIAL OBJECT / {planet.name.toUpperCase()}</div></div>
   </section>
   <section className="section viewpoint"><div className="eyebrow">03 / SIGNATURE EXPERIENCE</div><h2>Change your cosmic viewpoint.</h2><p className="muted">If you observed one world from another, how old would the light be when it reached you?</p><div className="view-controls"><label>Observer<select value={observer} onChange={e=>setObserver(e.target.value)}>{planets.map(p=><option>{p.name}</option>)}</select></label><label>Looking at<select value={target} onChange={e=>setTarget(e.target.value)}>{planets.map(p=><option>{p.name}</option>)}</select></label></div>{perspective&&<div className="perspective-result"><div><small>APPROXIMATE LIGHT-TRAVEL TIME</small><strong>{perspective.minutes<60?`${perspective.minutes.toFixed(1)} minutes`:`${(perspective.minutes/60).toFixed(2)} hours`}</strong></div><div><small>MODELLED DISTANCE</small><strong>{fmt(perspective.km)} km</strong><span>{(perspective.km/9.4607e12).toFixed(9)} light-years</span></div></div>}<p className="footnote">Educational estimate using simplified circular, coplanar planetary orbits. Real values require date-specific ephemerides and 3D positions. The light-time describes the travel delay, not a real-time photograph from the observer.</p></section>
   <section className="section satellite-section"><div className="section-heading"><div><div className="eyebrow">04 / LIVE SPACE</div><h2>Earth has company.</h2><p>Explore orbital objects using current public orbital elements.</p></div><button className="outline" onClick={loadSatellites}>Load live satellite data <ArrowUpRight size={15}/></button></div><div className="sat-box"><div className="sat-earth"></div><div className="sat-info"><div className="eyebrow">CELESTRAK · STATIONS GROUP</div><h3>Satellites in orbit</h3><p>{satStatus}</p>{satUpdated&&<small>Elements retrieved: {satUpdated}</small>}{satellites.length>0&&<ul>{satellites.map(s=><li key={s.NORAD_CAT_ID}><span>{s.OBJECT_NAME}</span><small>NORAD {s.NORAD_CAT_ID}</small></li>)}</ul>}<small className="footnote">This first version retrieves orbital elements for station-class objects; it does not yet render their live positions on the globe. Position tracking, observer location and pass predictions are planned next. Availability depends on CelesTrak access.</small></div></div></section>
   <section className="section blackhole"><div className="blackhole-art"><div className="bh-ring"></div><div className="bh-core"></div></div><div><div className="eyebrow">05 / COSMIC MYSTERIES</div><h2>Where spacetime bends.</h2><p>Explore black holes, event horizons, accretion disks and gravitational lensing. Learn what telescopes have observed, what simulations reveal and what remains unknown.</p><div className="chips"><span>Event horizon</span><span>Accretion disk</span><span>Gravitational lensing</span></div><small className="footnote">Conceptual artwork; not a scale model or direct image.</small></div></section>
   <section className="section wonder"><div className="eyebrow">06 / COSMIC WONDER</div><div className="wonder-card"><Sparkles size={20}/><small>RANDOM FACT · {fact+1} OF {wonders.length}</small><h2>{wonders[fact][0]}</h2><p>{wonders[fact][1]}</p><button className="outline" onClick={()=>setFact((fact+1)%wonders.length)}>Surprise me <Sparkles size={15}/></button></div></section>
   <section className="section culture"><div><div className="eyebrow">07 / COSMIC CULTURE</div><h2>Science meets cinema.</h2><p>Explore the science behind space-inspired films, and discover orchestral scores and ambient soundscapes that complement a cosmic journey.</p></div><div className="culture-cards"><article><span>FILM & SCIENCE</span><h3>Interstellar</h3><p>Black holes, relativity and the science behind the spectacle.</p></article><article><span>FILM & SCIENCE</span><h3>Oppenheimer</h3><p>Explore the physics, history and human story behind the film.</p></article><article><span>SOUND WORLDS</span><h3>Cosmic Soundscapes</h3><p>Discover authorised orchestral scores, ambient music and scientific sonifications.</p></article></div><small className="footnote">Music and film are not hosted here. Future links/embeds must use authorised services and respect licensing.</small></section>
  </main>
  <footer><a className="brand" href="#">✦ ZENSTELLAR</a><span>Explore beyond what you know.</span><span>Scientific curiosity, cinematic wonder.</span></footer>
 </div>
}
export default App;