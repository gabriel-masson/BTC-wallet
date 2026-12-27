// Etapa 1: gerador de carteiras Bitcoin (rede de TESTE: testnet4)
const fs = require('node:fs');
const bip39 = require('bip39');
const { BIP32Factory } = require('bip32');
const ecc = require('tiny-secp256k1');
const bitcoin = require('bitcoinjs-lib');

const bip32 = BIP32Factory(ecc);

// testnet3 e testnet4 usam os mesmos prefixos (tb1..., vprv, c...)
const rede = bitcoin.networks.testnet;

// BIP84 (SegWit nativo) / 1' = rede de teste / conta 0 / recebimento / índice 0
const CAMINHO = "m/84'/1'/0'/0/0";

function gerarCarteira(mnemonic = bip39.generateMnemonic()) {
  // 1. Palavras -> seed binária de 64 bytes
  const seed = bip39.mnemonicToSeedSync(mnemonic);

  // 2. Seed -> chave mestra (raiz da árvore HD)
  const raiz = bip32.fromSeed(seed, rede);

  // 3. Chave mestra -> chave filha no caminho escolhido
  const filha = raiz.derivePath(CAMINHO);

  // 4. Chave pública -> endereço tb1q...
  const { address } = bitcoin.payments.p2wpkh({
    pubkey: filha.publicKey,
    network: rede,
  });

  return {
    rede: 'testnet4',
    mnemonic,
    caminho: CAMINHO,
    endereco: address,
    chavePublica: Buffer.from(filha.publicKey).toString('hex'),
    chavePrivadaWIF: filha.toWIF(),
  };
}

if (require.main === module) {
  const carteira = gerarCarteira();

  try {
    // flag 'wx': falha se o arquivo já existir (não apaga sua carteira)
    fs.writeFileSync('carteira.json', JSON.stringify(carteira, null, 2), {
      flag: 'wx',
      mode: 0o600,
    });
  } catch (erro) {
    if (erro.code !== 'EEXIST') throw erro;
    console.error('carteira.json já existe. Renomeie-o para gerar outra.');
    process.exit(1);
  }

  console.log(carteira);
  console.log('\nSalvo em carteira.json. Nunca publique esse arquivo.');
}

module.exports = { gerarCarteira };