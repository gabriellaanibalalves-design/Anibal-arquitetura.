'use strict';

// serviços escolhidos pelo cliente: nome, porte e quantidade
let carrinho = [];

const PORTES = ['Pequeno', 'Médio', 'Grande'];
const $ = (id) => document.getElementById(id);


/* ---------- Escolher / tirar um serviço ---------- */
function escolher(elemento) {
    const nome = elemento.dataset.nome;
    const posicao = carrinho.findIndex((item) => item.nome === nome);

    if (posicao === -1) {
        carrinho.push({ nome: nome, porte: '', quantidade: 1 });
        elemento.classList.add('selecionado');
        elemento.setAttribute('aria-pressed', 'true');
    } else {
        carrinho.splice(posicao, 1);
        elemento.classList.remove('selecionado');
        elemento.setAttribute('aria-pressed', 'false');
    }

    $('resultado').style.display = 'none';
    mostrarPedido();
}

document.querySelectorAll('.produto').forEach((cartao) => {
    cartao.addEventListener('click', () => escolher(cartao));
    cartao.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            escolher(cartao);
        }
    });
});

// se alguma imagem não carregar, esconde só a imagem (a legenda continua)
document.querySelectorAll('.produto img, .banner').forEach((img) => {
    img.addEventListener('error', () => { img.style.visibility = 'hidden'; });
});


/* ---------- Lista do orçamento ---------- */
function mostrarPedido() {
    const lista = $('listaPedido');

    if (carrinho.length === 0) {
        lista.innerHTML = '<p>Nenhum serviço selecionado. Clique nas imagens acima.</p>';
        $('total').textContent = '';
        return;
    }

    lista.innerHTML = carrinho.map((item, i) => {
        const opcoes = PORTES.map((p) =>
            `<option value="${p}"${item.porte === p ? ' selected' : ''}>${p}</option>`
        ).join('');

        return `<div class="item">
            <p><strong>${item.nome}</strong></p>
            <label for="porte${i}">Porte do projeto</label>
            <select id="porte${i}" data-i="${i}" data-campo="porte">
                <option value="">Selecione</option>${opcoes}
            </select>
            <label for="qtd${i}">Quantidade de ambientes ou cenários</label>
            <input id="qtd${i}" type="number" min="1" value="${item.quantidade}" data-i="${i}" data-campo="quantidade">
        </div>`;
    }).join('');

    $('total').textContent = 'Serviços selecionados: ' + carrinho.length;
}

$('listaPedido').addEventListener('change', (e) => {
    const campo = e.target.dataset.campo;
    if (!campo) return;
    const item = carrinho[Number(e.target.dataset.i)];

    if (campo === 'porte') {
        item.porte = e.target.value;
    } else {
        item.quantidade = Math.max(1, parseInt(e.target.value, 10) || 1);
        e.target.value = item.quantidade;
    }
});


/* ---------- Solicitar orçamento ---------- */
function mostrarMensagem(html) {
    const resultado = $('resultado');
    resultado.innerHTML = html;
    resultado.style.display = 'block';
}

const erro = (texto) => mostrarMensagem(`<p class="erro">${texto}</p>`);

$('finalizar').addEventListener('click', () => {
    const nome = $('nomeCliente').value.trim();
    const contato = $('contatoCliente').value.trim();

    if (carrinho.length === 0) return erro('Escolha pelo menos um serviço.');

    const semPorte = carrinho.find((item) => !item.porte);
    if (semPorte) return erro('Escolha o porte de: ' + semPorte.nome + '.');

    if (nome.length < 3) return erro('Digite seu nome.');
    if (contato.length < 8) return erro('Digite um WhatsApp ou e-mail para retornarmos.');

    let resumo = '<h3>Pedido de orçamento enviado!</h3>';
    resumo += '<p>Cliente: ' + nome.replace(/</g, '&lt;') + '</p>';
    carrinho.forEach((item) => {
        resumo += `<p>${item.quantidade}x ${item.nome} (porte ${item.porte.toLowerCase()})</p>`;
    });
    resumo += '<p>Retornaremos em até 1 dia útil.</p>';

    // Aqui entraria o envio real (Formspree, EmailJS ou back-end próprio).
    mostrarMensagem(resumo);
});