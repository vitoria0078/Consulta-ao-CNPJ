async function buscarCNPJ() {
    const cnpj = document.getElementById('cnpjInput').value.replace(/\D/g, '');
    const card = document.getElementById('resultCard');
    const loader = document.getElementById('loader');

    if (cnpj.length !== 14) {
        alert("Por favor, digite um CNPJ válido com 14 dígitos.");
        return;
    }

    loader.classList.remove('hidden');
    card.classList.add('hidden');

    try {
        const response = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${cnpj}`);
        
        if (!response.ok) throw new Error('CNPJ não encontrado');
        
        const data = await response.json();
        preencherDados(data);
        
        loader.classList.add('hidden');
        card.classList.remove('hidden');
    } catch (error) {
        alert(error.message);
        loader.classList.add('hidden');
    }
}

function preencherDados(data) {
    document.getElementById('razao_social').innerText = data.razao_social;
    document.getElementById('nome_fantasia').innerText = data.nome_fantasia || "Não informado";
    document.getElementById('cnpj_display').innerText = data.cnpj;
    document.getElementById('data_inicio').innerText = data.data_inicio_atividade;
    document.getElementById('capital_social').innerText = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(data.capital_social);
    document.getElementById('ddd_telefone').innerText = `(${data.ddd_telefone_1}) ${data.telefone_1 || ''}`;
    document.getElementById('email').innerText = data.email || "Não informado";
    document.getElementById('atividade_principal').innerText = `${data.cnae_fiscal} - ${data.cnae_fiscal_descricao}`;
    
    document.getElementById('endereco_completo').innerText = 
        `${data.logradouro}, ${data.numero}. ${data.bairro} - ${data.municipio}/${data.uf}`;

    // Quadro de Sócios
    const listaQsa = document.getElementById('qsa_lista');
    listaQsa.innerHTML = "";
    data.qsa.forEach(socio => {
        const li = document.createElement('li');
        li.innerText = `${socio.nome_socio} (${socio.qualificacao_socio})`;
        listaQsa.appendChild(li);
    });
}

function gerarPDF() {
    const elemento = document.getElementById('printArea');
    const opcoes = {
        margin: 10,
        filename: `relatorio_cnpj_${document.getElementById('cnpjInput').value}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().set(opcoes).from(elemento).save();
}