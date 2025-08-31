document.addEventListener('DOMContentLoaded', function () {
  const form = document.getElementById('form');
  const tabelaCorpo = document.getElementById('tabelaCorpo');
  const filterInput = document.getElementById('filterInput');

  // Inicializa localStorage se vazio
  if (!localStorage.getItem('garantiaItems')) {
    localStorage.setItem('garantiaItems', JSON.stringify([]));
  }

  // Carrega dados ao iniciar
  loadFromLocalStorage();

  // Evento submit do formulário
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    addEntry();
  });

  // Evento input para filtro em tempo real
  filterInput.addEventListener('input', aplicarFiltro);

  // Adiciona nova entrada
  function addEntry() {
    const cliente = document.getElementById('cliente').value.trim();
    const ordemServico = document.getElementById('ordemServico').value.trim();
    const dataEntrada = document.getElementById('dataEntrada').value;
    const modelo = document.getElementById('modelo').value.trim();
    const status = document.getElementById('status').value;

    if (!cliente || !ordemServico || !dataEntrada || !modelo || !status) {
      alert('Por favor, preencha todos os campos.');
      return;
    }

    const diasPendentes = calcularDias(dataEntrada);

    const newEntry = { cliente, ordemServico, dataEntrada, modelo, status, diasPendentes };

    const garantiaItems = JSON.parse(localStorage.getItem('garantiaItems'));
    garantiaItems.push(newEntry);
    localStorage.setItem('garantiaItems', JSON.stringify(garantiaItems));

    form.reset();
    loadFromLocalStorage();
  }

  // Carrega dados e atualiza tabela
  function loadFromLocalStorage() {
    tabelaCorpo.innerHTML = '';
    const garantiaItems = JSON.parse(localStorage.getItem('garantiaItems'));

    garantiaItems.forEach(item => {
      const tr = document.createElement('tr');

      tr.innerHTML = `
        <td>${item.cliente}</td>
        <td>${item.ordemServico}</td>
        <td>${item.dataEntrada}</td>
        <td>${item.modelo}</td>
        <td>${item.status}</td>
        <td>${item.diasPendentes ?? calcularDias(item.dataEntrada)}</td>
        <td><button class="btn-delete">Deletar</button></td>
      `;

      tr.querySelector('.btn-delete').addEventListener('click', () => {
        deleteEntry(item.ordemServico);
      });

      tabelaCorpo.appendChild(tr);
    });

    aplicarFiltro(); // Aplica filtro atual após recarregar
  }

  // Calcula dias pendentes entre dataEntrada e hoje
  function calcularDias(dataEntrada) {
    const hoje = new Date();
    const entrada = new Date(dataEntrada);
    const diff = Math.floor((hoje - entrada) / (1000 * 60 * 60 * 24));
    return diff >= 0 ? diff : 0;
  }

  // Deleta entrada pelo número da ordem de serviço
  function deleteEntry(ordemServico) {
    let garantiaItems = JSON.parse(localStorage.getItem('garantiaItems'));
    garantiaItems = garantiaItems.filter(item => item.ordemServico !== ordemServico);
    localStorage.setItem('garantiaItems', JSON.stringify(garantiaItems));
    loadFromLocalStorage();
  }

  // Aplica filtro na tabela por cliente ou modelo
  function aplicarFiltro() {
  const filtro = filterInput.value.toLowerCase();
  const linhas = tabelaCorpo.getElementsByTagName('tr');

  for (let linha of linhas) {
    const cliente = linha.cells[0].textContent.toLowerCase();
    const modelo = linha.cells[3].textContent.toLowerCase();

    linha.style.display = cliente.includes(filtro) || modelo.includes(filtro) ? '' : 'none';
  }
}


  // Ordena tabela por data de entrada
  window.ordenarTabela = function (order) {
    const linhas = Array.from(tabelaCorpo.getElementsByTagName('tr'));

    linhas.sort((a, b) => {
      const dataA = new Date(a.cells[2].textContent);
      const dataB = new Date(b.cells[2].textContent);

      return order === 'asc' ? dataA - dataB : dataB - dataA;
    });

    tabelaCorpo.innerHTML = '';
    linhas.forEach(linha => tabelaCorpo.appendChild(linha));
  };

  // Exportar CSV (exemplo simples)
  window.exportarCSV = function () {
    const garantiaItems = JSON.parse(localStorage.getItem('garantiaItems'));
    if (!garantiaItems.length) {
      alert('Nenhum dado para exportar.');
      return;
    }

    const headers = ['Cliente', 'Ordem de Serviço', 'Data de Entrada', 'Modelo', 'Status', 'Dias Pendentes'];
    const csvRows = [headers.join(',')];

    garantiaItems.forEach(item => {
      const row = [
        `"${item.cliente}"`,
        `"${item.ordemServico}"`,
        `"${item.dataEntrada}"`,
        `"${item.modelo}"`,
        `"${item.status}"`,
        `"${item.diasPendentes}"`
      ];
      csvRows.push(row.join(','));
    });

    const csvString = csvRows.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'garantia.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
});