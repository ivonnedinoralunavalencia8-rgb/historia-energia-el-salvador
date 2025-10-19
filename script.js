// Interactivity v2: parallax, menu, timeline animations, simulator, drafts

// Parallax effect on scroll (simple)
const parallax = document.getElementById('parallax');
window.addEventListener('scroll', () => {
  const sc = window.scrollY;
  if (parallax) {
    parallax.style.backgroundPosition = `center ${-sc * 0.12}px`;
  }
});

// Mobile menu toggle
const menuToggle = document.getElementById('menuToggle');
const nav = document.getElementById('main-nav');
menuToggle && menuToggle.addEventListener('click', () => {
  const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', !expanded);
  if (nav) nav.style.display = expanded ? 'none' : 'flex';
  menuToggle.classList.toggle('open');
});

// Close mobile nav when clicking a link
document.querySelectorAll('.nav-link').forEach(a => a.addEventListener('click', () => {
  if (window.innerWidth < 900 && nav) { nav.style.display = 'none'; menuToggle.setAttribute('aria-expanded', 'false'); }
}));

// Timeline filter
document.getElementById('btnFilter')?.addEventListener('click', () => {
  const q = document.getElementById('filterYear').value.trim();
  const events = document.querySelectorAll('.timeline .event');
  if(!q){ alert('Escribe un año para filtrar'); return; }
  let any=false;
  events.forEach(ev => {
    const year = ev.getAttribute('data-year') || '';
    if(year.includes(q)) { ev.style.display = 'block'; any = true; ev.classList.add('visible'); }
    else ev.style.display = 'none';
  });
  if(!any) alert('No se encontraron eventos para: ' + q);
});
document.getElementById('btnClear')?.addEventListener('click', () => {
  document.getElementById('filterYear').value = '';
  document.querySelectorAll('.timeline .event').forEach(ev => { ev.style.display = 'block'; ev.classList.add('visible'); });
});

// Reveal timeline items on load/scroll
function revealTimeline(){
  document.querySelectorAll('.timeline .event').forEach((el, idx) => {
    setTimeout(()=> el.classList.add('visible'), idx * 140);
  });
}
window.addEventListener('load', revealTimeline);

// Energy simulator (same logic)
let loads = JSON.parse(localStorage.getItem('sv_loads') || '[]');
function refreshLoads(){
  const el = document.getElementById('loads');
  if(!el) return;
  if(loads.length === 0){ el.textContent = 'No hay cargas añadidas.'; document.getElementById('summary').textContent = ''; return; }
  el.innerHTML = '<ul style="padding-left:18px;color:var(--muted)">' + loads.map((l,i) => `<li>${l.name}: ${l.watts} W × ${l.hours} h/día <button style="margin-left:8px" onclick="removeLoad(${i})">Eliminar</button></li>`).join('') + '</ul>';
  const totalW = loads.reduce((s,l) => s + (l.watts * l.hours), 0);
  const kwh = (totalW / 1000).toFixed(2);
  const kgWoodPerDay = (kwh / 4).toFixed(2);
  document.getElementById('summary').textContent = `Consumo estimado: ${kwh} kWh/día — equivalente aproximado a ${kgWoodPerDay} kg de biomasa.`;
}
function addLoad(){
  const sel = document.getElementById('appliance');
  const watts = Number(sel.value);
  const name = sel.options[sel.selectedIndex].text;
  const hours = Number(document.getElementById('hours').value) || 0;
  if(!watts || hours <= 0){ alert('Selecciona un aparato y pon horas mayores que 0'); return; }
  loads.push({name, watts, hours});
  localStorage.setItem('sv_loads', JSON.stringify(loads));
  refreshLoads();
}
function removeLoad(i){ loads.splice(i,1); localStorage.setItem('sv_loads', JSON.stringify(loads)); refreshLoads(); }
function resetLoads(){ loads = []; localStorage.removeItem('sv_loads'); refreshLoads(); }
document.getElementById('addLoad')?.addEventListener('click', addLoad);
document.getElementById('resetLoads')?.addEventListener('click', resetLoads);
refreshLoads();

// Contact form (local draft + fake send)
document.getElementById('saveDraft')?.addEventListener('click', () => {
  const data = {
    name: document.getElementById('name').value,
    email: document.getElementById('email').value,
    message: document.getElementById('message').value,
    time: Date.now()
  };
  localStorage.setItem('sv_contact_draft', JSON.stringify(data));
  const msg = document.getElementById('formMsg');
  msg && (msg.textContent = 'Borrador guardado en tu navegador.');
  setTimeout(() => msg && (msg.textContent = ''), 2500);
});
document.getElementById('contactForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('name').value;
  const msg = document.getElementById('formMsg');
  msg && (msg.textContent = `Gracias ${name}. Tu mensaje está guardado localmente.`);
  const sent = JSON.parse(localStorage.getItem('sv_sent_messages') || '[]');
  sent.push({ name, email: document.getElementById('email').value, message: document.getElementById('message').value, time: Date.now() });
  localStorage.setItem('sv_sent_messages', JSON.stringify(sent));
  setTimeout(() => msg && (msg.textContent = ''), 3000);
});
// Load draft on page load
(function(){
  const d = localStorage.getItem('sv_contact_draft');
  if(!d) return;
  try{
    const obj = JSON.parse(d);
    if(obj.name) document.getElementById('name').value = obj.name;
    if(obj.email) document.getElementById('email').value = obj.email;
    if(obj.message) document.getElementById('message').value = obj.message;
  }catch(e){}
})();