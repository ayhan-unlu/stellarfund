// Freighter Wallet API Wrapper (v6.x)
import {
    isConnected,
    isAllowed,
    requestAccess,
    getAddress,
    signTransaction,
} from '@stellar/freighter-api';

const CONNECT_TIMEOUT = 5000; // 5 seconds

function withTimeout(promise, ms) {
    return Promise.race([
        promise,
        new Promise((_, reject) =>
            setTimeout(() => reject(new Error('TIMEOUT')), ms)
        ),
    ]);
}

export async function checkFreighterInstalled() {
    try {
        const result = await withTimeout(isConnected(), CONNECT_TIMEOUT);
        // v6 returns { isConnected: boolean }
        if (typeof result === 'object' && result !== null) {
            return result.isConnected === true;
        }
        return result === true;
    } catch {
        return false;
    }
}

export async function connectWallet() {
    const installed = await checkFreighterInstalled();
    if (!installed) {
        throw new Error('FREIGHTER_NOT_INSTALLED');
    }

    // Request access
    const allowed = await isAllowed();
    const isUserAllowed = typeof allowed === 'object' ? allowed.isAllowed : allowed;

    if (!isUserAllowed) {
        await requestAccess();
    }

    // Get address (v6 API uses getAddress)
    const result = await getAddress();
    const address = typeof result === 'object' ? result.address : result;

    if (!address) {
        throw new Error('Could not get address from Freighter. Please unlock your wallet and try again.');
    }

    return address;
}

export async function signStellarTransaction(xdr, networkPassphrase) {
    try {
        const result = await signTransaction(xdr, {
            networkPassphrase,
        });
        // v6 may return { signedTxXdr: string } or a string
        return typeof result === 'object' ? result.signedTxXdr : result;
    } catch (e) {
        if (e.message?.includes('User declined') || e.message?.includes('rejected')) {
            throw new Error('Transaction was rejected by user');
        }
        throw e;
    }
}

export async function getWalletAddress() {
    try {
        const result = await getAddress();
        return typeof result === 'object' ? result.address : result;
    } catch {
        return null;
    }
}
