const $ = id => document.getElementById(id);
const KEY = "alertaVecinal";
const semilla = [
  { tipo: "Inundación", grave: "Moderado", lugar: "Av. Kantutani, Zona Sur", zona: "Zona Sur", hora: "Hace 2 h", verificada: true },
  { tipo: "Deslizamiento", grave: "Leve", lugar: "Calle 12, Villa Fátima", zona: "Villa Fátima", hora: "Ayer", verificada: true }
];
let alertas = JSON.parse(localStorage.getItem(KEY) || "null") || semilla;
let temporizador;

function guardar() { localStorage.setItem(KEY, JSON.stringify(alertas)); }
function ir(n) {
  ["p1", "p2", "p3"].forEach((p, i) => $(p).classList.toggle("activa", i === n - 1));
  window.scrollTo(0, 0);
}

function pintarInicio() {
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
    $("gps").textContent = "Usar mi ubicación actual";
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
