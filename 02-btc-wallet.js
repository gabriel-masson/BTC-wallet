// Etapa 3: consulta o saldo do endereço na testnet4 (só usa dados públicos)
const fs = require('node:fs');

const API = 'https://mempool.space/testnet4/api';

// Usa o endereço passado no terminal ou o de carteira.json
const endereco =
  process.argv[2] ||
  JSON.parse(fs.readFileSync('carteira.json', 'utf8')).endereco;

// 1 BTC = 100.000.000 satoshis
const emBTC = (sats) => (sats / 1e8).toFixed(8);

// recebido - gasto
const saldo = (s) => s.funded_txo_sum - s.spent_txo_sum;

async function main() {
  const resposta = await fetch(`${API}/address/${endereco}`);
  if (!resposta.ok) {
    throw new Error(`API respondeu ${resposta.status}: ${await resposta.text()}`);
  }
  const dados = await resposta.json();

  console.log('Endereço:  ', endereco);
  // chain_stats = já está em um bloco; mempool_stats = ainda na fila
  console.log('Confirmado:', emBTC(saldo(dados.chain_stats)), 'tBTC');
  console.log('Pendente:  ', emBTC(saldo(dados.mempool_stats)), 'tBTC');
  console.log(`Explorador: https://mempool.space/testnet4/address/${endereco}`);
}

main().catch((erro) => {
  console.error('Falha na consulta:', erro.message);
  process.exitCode = 1;
});