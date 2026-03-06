// Stellar SDK and Freighter wallet integration
import * as StellarSdk from '@stellar/stellar-sdk';

const TESTNET_RPC = 'https://soroban-testnet.stellar.org';
const TESTNET_PASSPHRASE = 'Test SDF Network ; September 2015';
const FRIENDBOT_URL = 'https://friendbot.stellar.org';

// This will be set after deployment
let CONTRACT_ID = localStorage.getItem('stellarfund_contract_id') || '';

export function setContractId(id) {
  CONTRACT_ID = id;
  localStorage.setItem('stellarfund_contract_id', id);
}

export function getContractId() {
  return CONTRACT_ID;
}

export function getServer() {
  return new StellarSdk.SorobanRpc.Server(TESTNET_RPC);
}

export function getNetworkPassphrase() {
  return TESTNET_PASSPHRASE;
}

// Fund an account with testnet XLM via Friendbot
export async function fundWithFriendbot(address) {
  const response = await fetch(`${FRIENDBOT_URL}?addr=${address}`);
  if (!response.ok) {
    throw new Error('Failed to fund account with Friendbot');
  }
  return response.json();
}

// Get account balance
export async function getAccountBalance(address) {
  try {
    const server = new StellarSdk.Horizon.Server('https://horizon-testnet.stellar.org');
    const account = await server.loadAccount(address);
    const nativeBalance = account.balances.find(b => b.asset_type === 'native');
    return nativeBalance ? parseFloat(nativeBalance.balance) : 0;
  } catch (e) {
    console.error('Error loading account balance:', e);
    return 0;
  }
}

// Convert XLM to stroops (1 XLM = 10_000_000 stroops)
export function xlmToStroops(xlm) {
  return Math.floor(xlm * 10_000_000);
}

// Convert stroops to XLM
export function stroopsToXlm(stroops) {
  return Number(stroops) / 10_000_000;
}

// Shorten a Stellar address for display
export function shortenAddress(address) {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

// Format XLM amount
export function formatXlm(stroops) {
  const xlm = stroopsToXlm(stroops);
  return xlm.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Call a read-only contract method
export async function callContractView(method, ...args) {
  if (!CONTRACT_ID) throw new Error('Contract ID not set');

  const server = getServer();
  const contract = new StellarSdk.Contract(CONTRACT_ID);

  const tx = new StellarSdk.TransactionBuilder(
    new StellarSdk.Account('GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF', '0'),
    {
      fee: '100',
      networkPassphrase: TESTNET_PASSPHRASE,
    }
  )
    .addOperation(contract.call(method, ...args))
    .setTimeout(30)
    .build();

  const response = await server.simulateTransaction(tx);
  if (StellarSdk.SorobanRpc.Api.isSimulationError(response)) {
    throw new Error(`Simulation error: ${response.error}`);
  }

  return response.result?.retval;
}

// Build and submit a contract invocation transaction
export async function callContractAction(publicKey, method, ...args) {
  if (!CONTRACT_ID) throw new Error('Contract ID not set');

  const server = getServer();
  const contract = new StellarSdk.Contract(CONTRACT_ID);
  const account = await server.getAccount(publicKey);

  const tx = new StellarSdk.TransactionBuilder(account, {
    fee: '10000000',
    networkPassphrase: TESTNET_PASSPHRASE,
  })
    .addOperation(contract.call(method, ...args))
    .setTimeout(300)
    .build();

  // Simulate to get the prepared transaction
  const simulated = await server.simulateTransaction(tx);
  if (StellarSdk.SorobanRpc.Api.isSimulationError(simulated)) {
    throw new Error(`Simulation error: ${simulated.error}`);
  }

  const preparedTx = StellarSdk.SorobanRpc.assembleTransaction(tx, simulated).build();

  return {
    toXDR: () => preparedTx.toXDR(),
    networkPassphrase: TESTNET_PASSPHRASE,
  };
}
