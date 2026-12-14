
let ganhos = JSON.parse(localStorage.getItem("ganhos")) || [];
let contas = JSON.parse(localStorage.getItem("contas")) || [];

const dinheiro = (valor) => {
    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
};

function salvar() {
    localStorage.setItem("ganhos", JSON.stringify(ganhos));
    localStorage.setItem("contas", JSON.stringify(contas));
}

// CADASTRAR GANHOS
document.getElementById("formGanho").addEventListener("submit", function(e) {
    e.preventDefault();

    ganhos.push({
        id: Date.now(),
        nome: document.getElementById("nomeGanho").value,
        valor: Number(document.getElementById("valorGanho").value),
        data: document.getElementById("dataGanho").value
    });

    salvar();
    this.reset();
    atualizar();
});

// CADASTRAR CONTAS
document.getElementById("formConta").addEventListener("submit", function(e) {
    e.preventDefault();

    contas.push({
        id: Date.now(),
        nome: document.getElementById("nomeConta").value,
        valor: Number(document.getElementById("valorConta").value),
        data: document.getElementById("dataConta").value,
        pago: false
    });

    salvar();
    this.reset();
    atualizar();
});

// EXCLUIR GANHO
function excluirGanho(id) {
    ganhos = ganhos.filter(g => g.id !== id);
    salvar();
    atualizar();
}

// EXCLUIR CONTA
function excluirConta(id) {
    contas = contas.filter(c => c.id !== id);
    salvar();
    atualizar();
}

// MARCAR CONTA COMO PAGA
function marcarPago(id) {
    const conta = contas.find(c => c.id === id);

    if (!conta) return;

    conta.pago = !conta.pago;

    salvar();
    atualizar();
}

// ATUALIZAR INFORMAÇÕES
function atualizar() {

    const totalGanhos = ganhos.reduce(
        (soma, g) => soma + Number(g.valor), 0
    );

    const totalContas = contas.reduce(
        (soma, c) => soma + Number(c.valor), 0
    );

    const totalPago = contas
        .filter(c => c.pago)
        .reduce((soma, c) => soma + Number(c.valor), 0);

    const saldo = totalGanhos - totalContas;

    // RESUMO
    document.getElementById("totalGanhos").textContent =
        dinheiro(totalGanhos);

    document.getElementById("totalContas").textContent =
        dinheiro(totalContas);

    document.getElementById("totalPago").textContent =
        dinheiro(totalPago);

    document.getElementById("saldo").textContent =
        dinheiro(saldo);

    document.getElementById("saldo").style.color =
        saldo < 0 ? "#ff7777" : "#75e0a1";

    document.getElementById("mensagem").textContent =
        saldo < 0
        ? "Está faltando " + dinheiro(Math.abs(saldo)) + " para pagar todas as contas."
        : "Depois de pagar todas as contas, sobrarão " + dinheiro(saldo) + ".";

    // SITUAÇÃO FINANCEIRA
    const pendente = totalContas - totalPago;

    document.getElementById("situacao").textContent =
        `Você recebeu ${dinheiro(totalGanhos)}, pagou ${dinheiro(totalPago)} e ainda possui ${dinheiro(pendente)} em contas pendentes.`;

    // LISTA DE GANHOS
    document.getElementById("listaGanhos").innerHTML =
        ganhos.map(g => `
            <div class="item">
                <div>
                    <strong>${g.nome}</strong><br>
                    <small>${g.data.split("-").reverse().join("/")}</small>
                </div>

                <strong class="verde">${dinheiro(g.valor)}</strong>

                <button class="apagar"
                    onclick="excluirGanho(${g.id})">
                    Excluir
                </button>
            </div>
        `).join("");

    // LISTA DE CONTAS
    document.getElementById("listaContas").innerHTML =
        contas.map(c => `
            <div class="item">
                <div>
                    <strong>${c.nome}</strong><br>
                    <small>Vencimento: ${c.data.split("-").reverse().join("/")}</small>
                </div>

                <strong>${dinheiro(c.valor)}</strong>

                <span class="${c.pago ? 'pago' : 'pendente'}">
                    ${c.pago ? 'Paga' : 'Pendente'}
                </span>

                <button onclick="marcarPago(${c.id})">
                    ${c.pago ? 'Desfazer' : 'Pagar'}
                </button>

                <button class="apagar"
                    onclick="excluirConta(${c.id})">
                    Excluir
                </button>
            </div>
        `).join("");

    // PRÓXIMOS VENCIMENTOS
    const proximas = contas
        .filter(c => !c.pago)
        .sort((a, b) => a.data.localeCompare(b.data));

    document.getElementById("vencimentos").innerHTML =
        proximas.length > 0
        ? proximas.map(c => `
            <div class="item">
                <strong>${c.nome}</strong>
                <span>
                    ${c.data.split("-").reverse().join("/")}
                    · ${dinheiro(c.valor)}
                </span>
            </div>
        `).join("")
        : "Nenhuma conta pendente.";
}

// INICIAR SISTEMA
atualizar();
