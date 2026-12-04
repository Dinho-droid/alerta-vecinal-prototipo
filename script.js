const $ = id => document.getElementById(id);
const KEY = "alertaVecinal";
const semilla = [
  { tipo: "Inundación", grave: "Moderado", lugar: "Av. Kantutani, Zona Sur", zona: "Zona Sur", hora: "Hace 2 h", verificada: true },
  { tipo: "Deslizamiento", grave: "Leve", lugar: "Calle 12, Villa Fátima", zona: "Villa Fátima", hora: "Ayer", verificada: true }
];
let alertas = JSON.parse(localStorage.getItem(KEY) || "null") || semilla;
let temporizador;

const CLIMA = {
  "Zona Sur": { tipo: "lluvia", icono: "🌧️", temp: 11, desc: "Lluvia moderada", riesgo: "medio",
    extra: "Humedad 88% · Viento 12 km/h · 8 mm/h", horas: [["+3 h", "🌧️", 10], ["+6 h", "⛈️", 9], ["+9 h", "☁️", 8]],
    reco: [["☔", "Lleva paraguas e impermeable y evita zonas bajas y cauces de ríos."], ["🚰", "Revisa que desagües y canaletas de tu calle estén despejados."], ["⛰️", "Suelo saturado: aléjate de laderas y taludes con grietas (riesgo de deslizamiento)."]] },
  "Centro": { tipo: "sol", icono: "☀️", temp: 17, desc: "Despejado", riesgo: "bajo",
    extra: "Humedad 32% · Índice UV 11 (extremo)", horas: [["+3 h", "☀️", 19], ["+6 h", "🌤️", 16], ["+9 h", "🌙", 9]],
    reco: [["🧴", "Radiación UV muy alta por la altura: usa protector solar FPS 30+ y sombrero."], ["💧", "Hidrátate con frecuencia; sobre los 3.600 m la deshidratación es más rápida."], ["🔥", "Evita quemas y fuego en áreas con pasto seco."]] },
  "Sopocachi": { tipo: "viento", icono: "💨", temp: 13, desc: "Rachas de viento", riesgo: "medio",
    extra: "Humedad 40% · Rachas hasta 55 km/h", horas: [["+3 h", "💨", 12], ["+6 h", "🌬️", 10], ["+9 h", "🌙", 7]],
    reco: [["🏚️", "Asegura techos de calamina, toldos y objetos sueltos en balcones."], ["🌳", "Evita caminar bajo árboles, cables o carteles publicitarios."], ["🔥", "No hagas fogatas: el viento aumenta el riesgo de propagación de incendios."]] },
  "Villa Fátima": { tipo: "tormenta", icono: "⛈️", temp: 9, desc: "Tormenta eléctrica", riesgo: "alto",
    extra: "Humedad 92% · Descargas eléctricas · 15 mm/h", horas: [["+3 h", "⛈️", 8], ["+6 h", "🌧️", 8], ["+9 h", "☁️", 7]],
    reco: [["⚡", "Evita árboles, postes y estructuras metálicas; busca refugio en un lugar cerrado."], ["🔌", "Desconecta aparatos eléctricos sensibles para prevenir daños por sobretensión."], ["🌊", "No cruces quebradas ni calles inundadas: la corriente puede arrastrar personas y vehículos."]] },
  "El Alto": { tipo: "nieve", icono: "❄️", temp: -2, desc: "Nevada y helada", riesgo: "alto",
    extra: "Humedad 70% · Viento 18 km/h · Sensación -7 °C", horas: [["+3 h", "❄️", -3], ["+6 h", "🌨️", -4], ["+9 h", "🌙", -6]],
    reco: [["🧥", "Temperatura bajo 0 °C: abrígate por capas y protege manos, orejas y cara."], ["🧊", "Riesgo de hielo en calzadas: conduce despacio y evita rutas de altura."], ["🏠", "La nieve acumulada aumenta la carga en techos; cuida a niños y adultos mayores."]] }
};

function guardar() { localStorage.setItem(KEY, JSON.stringify(alertas)); }
function ir(n) {
  ["p1", "p2", "p3"].forEach((p, i) => $(p).classList.toggle("activa", i === n - 1));
  window.scrollTo(0, 0);
}

function pintarClima() {
  const zona = $("zona").value, c = CLIMA[zona];
  $("clima").className = "clima " + c.tipo;
  $("clima").setAttribute("aria-label", "Clima en " + zona + ": " + c.desc + ", " + c.temp + " grados");
  $("cIcono").textContent = c.icono; $("cTemp").textContent = c.temp + "°C";
  $("cDesc").textContent = c.desc; $("cExtra").textContent = c.extra;
  $("horas").innerHTML = c.horas.map(h => "<li>" + h[0] + "<br>" + h[1] + " " + h[2] + "°</li>").join("");
  const r = $("riesgo");
  r.className = "insignia " + c.riesgo; r.textContent = "Riesgo " + c.riesgo;
  $("reco").innerHTML = "";
  c.reco.forEach(([ic, txt]) => {
    const li = document.createElement("li");
    li.innerHTML = '<span class="ic" aria-hidden="true"></span><span></span>';
    li.children[0].textContent = ic; li.children[1].textContent = txt;
    $("reco").append(li);
  });
  const fx = $("fx"); fx.innerHTML = "";
  const al = (a, b) => (a + Math.random() * (b - a)).toFixed(2);
  const gen = (cls, cant, estilo) => { for (let i = 0; i < cant; i++) { const s = document.createElement("span"); s.className = cls; s.style.cssText = estilo(); fx.append(s); } };
  if (c.tipo === "lluvia" || c.tipo === "tormenta") gen("gota", c.tipo === "tormenta" ? 45 : 30, () => "left:" + al(0, 100) + "%;animation-delay:-" + al(0, 1) + "s;animation-duration:" + al(.5, .9) + "s");
  if (c.tipo === "tormenta") gen("rayo", 1, () => "");
  if (c.tipo === "nieve") gen("copo", 28, () => "left:" + al(0, 100) + "%;animation-delay:-" + al(0, 4) + "s;animation-duration:" + al(3, 6) + "s");
  if (c.tipo === "viento") gen("raya", 10, () => "top:" + al(8, 160) + "px;animation-delay:-" + al(0, 1.6) + "s;animation-duration:" + al(1, 2) + "s");
  if (c.tipo === "sol") gen("disco", 1, () => "");
}

function pintarInicio() {
  pintarClima();
  const zona = $("zona").value;
  const deZona = alertas.filter(a => a.zona === zona);
  const graves = deZona.filter(a => a.grave === "Grave").length;
  const est = $("estado");
  if (graves) { est.className = "estado rojo"; $("estadoTitulo").textContent = "Riesgo alto en " + zona; $("estadoTexto").textContent = graves + " alerta(s) grave(s) activa(s)."; }
  else if (deZona.length) { est.className = "estado ambar"; $("estadoTitulo").textContent = "Precaución en " + zona; $("estadoTexto").textContent = deZona.length + " alerta(s) reciente(s)."; }
  else { est.className = "estado verde"; $("estadoTitulo").textContent = "Sin riesgos activos"; $("estadoTexto").textContent = "No hay alertas en " + zona + "."; }
  $("lista").innerHTML = "";
  if (!deZona.length) { $("lista").innerHTML = "<li><span></span><span>Aún no hay reportes en esta zona.</span></li>"; return; }
  deZona.forEach(a => {
    const li = document.createElement("li");
    li.innerHTML = '<span class="punto ' + a.grave + '"></span><strong></strong><small></small>';
    li.querySelector("strong").textContent = a.tipo + " · " + a.grave;
    li.querySelector("small").textContent = a.lugar + " · " + a.hora + (a.verificada ? " · Verificada" : " · En verificación");
    $("lista").append(li);
  });
}

function conexion() { $("offline").hidden = navigator.onLine; }
addEventListener("online", conexion); addEventListener("offline", conexion);

$("zona").addEventListener("change", pintarInicio);
$("irReportar").addEventListener("click", () => ir(2));
document.querySelectorAll("[data-ir]").forEach(b => b.addEventListener("click", () => ir(+b.dataset.ir)));
$("peligro").addEventListener("change", e => $("llamar").hidden = !e.target.checked);
$("desc").addEventListener("input", e => $("cuenta").textContent = e.target.value.length + " / 200");

$("gps").addEventListener("click", () => {
  const b = $("gps");
  if (!navigator.geolocation) { $("lugar").focus(); return; }
  b.textContent = "Buscando ubicación…";
  navigator.geolocation.getCurrentPosition(
    p => { $("lugar").value = "Mi ubicación (" + p.coords.latitude.toFixed(4) + ", " + p.coords.longitude.toFixed(4) + ")"; b.textContent = "Ubicación obtenida ✓"; $("eLugar").hidden = true; },
    () => { b.textContent = "No se pudo obtener. Escribe la dirección"; $("lugar").focus(); },
    { timeout: 8000 }
  );
});

$("foto").addEventListener("change", e => {
  const f = e.target.files[0];
  if (!f) return;
  $("vista").src = URL.createObjectURL(f); $("vista").hidden = false;
});

$("form").addEventListener("submit", e => {
  e.preventDefault();
  const tipo = document.querySelector("[name=tipo]:checked");
  const lugar = $("lugar").value.trim();
  $("eTipo").hidden = !!tipo; $("eLugar").hidden = !!lugar;
  if (!tipo || !lugar) return;
  const btn = $("enviar");
  btn.disabled = true; btn.textContent = "Enviando…";
  setTimeout(() => {
    const grave = document.querySelector("[name=grave]:checked").value;
    const codigo = "AV-" + Math.floor(1000 + Math.random() * 9000);
    alertas.unshift({ tipo: tipo.value, grave, lugar, zona: $("zona").value, hora: "Ahora", verificada: false, codigo });
    guardar();
    $("codigo").textContent = codigo;
    $("resumen").textContent = tipo.value + " (" + grave.toLowerCase() + ") en " + lugar + "." + (navigator.onLine ? "" : " Se enviará al volver la conexión.");
    $("form").reset(); $("vista").hidden = true; $("llamar").hidden = true; $("cuenta").textContent = "0 / 200";
    $("gps").textContent = "📍 Usar mi ubicación actual";
    btn.disabled = false; btn.textContent = "Enviar alerta";
    ir(3); seguimiento();
  }, 900);
});

function seguimiento() {
  clearInterval(temporizador);
  const li = [...$("pasos").children];
  let i = 0;
  const marcar = () => li.forEach((x, k) => { x.className = k < i ? "hecho" : k === i ? "actual" : ""; });
  marcar();
  temporizador = setInterval(() => {
    i++; marcar();
    if (i >= li.length) { clearInterval(temporizador); alertas[0].verificada = true; guardar(); }
  }, 2500);
}

$("inicio").addEventListener("click", () => { clearInterval(temporizador); pintarInicio(); ir(1); });
conexion(); pintarInicio();
