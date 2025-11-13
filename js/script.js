const ADMIN_PASSWORD = 'Cist123';
const $ = id => document.getElementById(id);
const showMsg = (t, ok = true) => {
  const e = $('mensaje');
  e.style.display = 'block';
  e.className = 'msg ' + (ok ? 'success' : 'error');
  e.textContent = t;
};
function validarDNI(dni) { return /^\d{8}$/.test(dni); }
function registrarVoto(dni, lista) {
  localStorage.setItem('votado_' + dni, new Date().toISOString());
  const key = 'conteo_' + lista;
  const c = parseInt(localStorage.getItem(key) || '0', 10);
  localStorage.setItem(key, (c + 1).toString());
}
function yaVoto(dni) { return localStorage.getItem('votado_' + dni) !== null; }
function getConteos() {
  return {
    lista1: parseInt(localStorage.getItem('conteo_lista1') || '0', 10),
    lista2: parseInt(localStorage.getItem('conteo_lista2') || '0', 10)
  };
}

let chart = null;
function actualizarGrafico() {
  const c = getConteos();
  const ctx = $('graficoResultados').getContext('2d');
  if (chart) chart.destroy();
  chart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Lista 1 — Renovación', 'Lista 2 — Unidad'],
      datasets: [{ label: 'Votos', data: [c.lista1, c.lista2] }]
    },
    options: { scales: { y: { beginAtZero: true } } }
  });
}

$('votarBtn').addEventListener('click', () => {
  const dni = $('dni').value.trim();
  const lista = document.querySelector('input[name="lista"]:checked');
  if (!validarDNI(dni)) return showMsg('Ingrese un DNI válido de 8 dígitos.', false);
  if (!lista) return showMsg('Seleccione una lista antes de votar.', false);
  if (yaVoto(dni)) return showMsg('Este DNI ya ha votado.', false);
  if (!confirm('Confirme su voto para ' + (lista.value === 'lista1' ? 'Lista 1 — Renovación' : 'Lista 2 — Unidad'))) return;
  registrarVoto(dni, lista.value);
  showMsg('Voto registrado correctamente.', true);
  $('dni').value = '';
  lista.checked = false;
});

$('limpiarBtn').addEventListener('click', () => {
  $('dni').value = '';
  const sel = document.querySelector('input[name="lista"]:checked');
  if (sel) sel.checked = false;
  $('mensaje').style.display = 'none';
});

$('loginAdmin').addEventListener('click', () => {
  const pass = prompt('Ingrese la contraseña de administrador:');
  if (pass === ADMIN_PASSWORD) {
    $('adminBtns').style.display = 'block';
    $('loginAdmin').style.display = 'none';
    actualizarGrafico();
    showMsg('Acceso de administrador concedido.', true);
  } else if (pass !== null) {
    alert('Contraseña incorrecta.');
  }
});

$('verResultados').addEventListener('click', () => {
  const c = getConteos();
  alert('Resultados actuales:\nLista 1 — Renovación: ' + c.lista1 + '\nLista 2 — Unidad: ' + c.lista2);
  actualizarGrafico();
});

$('exportarResultados').addEventListener('click', () => {
  const c = getConteos();
  const csv = 'Lista,Total\nLista 1 — Renovación,' + c.lista1 + '\nLista 2 — Unidad,' + c.lista2;
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'resultados_votacion.csv';
  a.click();
  URL.revokeObjectURL(url);
});

$('imprimirResultados').addEventListener('click', () => {
  const c = getConteos();
  const printWindow = window.open('', '', 'width=400,height=400');
  printWindow.document.write('<h2>Resultados de Votación</h2>');
  printWindow.document.write('<p><strong>Lista 1 — Renovación:</strong> ' + c.lista1 + '</p>');
  printWindow.document.write('<p><strong>Lista 2 — Unidad:</strong> ' + c.lista2 + '</p>');
  printWindow.print();
});

$('resetAll').addEventListener('click', () => {
  if (!confirm('¿Seguro que desea reiniciar la votación?')) return;
  Object.keys(localStorage).forEach(k => {
    if (k.startsWith('votado_') || k.startsWith('conteo_')) localStorage.removeItem(k);
  });
  showMsg('Votación reiniciada correctamente.', true);
  actualizarGrafico();
});
