import { useState } from 'react';
import { connectWallet } from '../lib/freighter';
import { shortenAddress, getAccountBalance } from '../lib/stellar';

// Generate a random testnet-style public key for demo
function generateDemoKey() {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    let key = 'G';
    for (let i = 0; i < 55; i++) {
        key += chars[Math.floor(Math.random() * chars.length)];
    }
    return key;
}

export default function WalletConnect({ publicKey, setPublicKey, onLog }) {
    const [connecting, setConnecting] = useState(false);

    const handleConnect = async () => {
        setConnecting(true);
        try {
            onLog?.('Initializing Freighter wallet connection...', 'info');
            const key = await connectWallet();
            setPublicKey(key);
            onLog?.(`Wallet connected: ${shortenAddress(key)}`, 'success');

            const balance = await getAccountBalance(key);
            onLog?.(`Balance: ${balance.toFixed(2)} XLM`, 'info');
        } catch (error) {
            if (error.message === 'FREIGHTER_NOT_INSTALLED' || error.message === 'TIMEOUT') {
                onLog?.('Freighter extension not detected', 'warn');
                onLog?.('Entering DEMO MODE — using simulated wallet', 'warn');

                // Auto-connect with demo key
                const demoKey = generateDemoKey();
                setPublicKey(demoKey);
                onLog?.(`Demo wallet: ${shortenAddress(demoKey)}`, 'success');
                onLog?.('Install Freighter (freighter.app) for real transactions', 'info');
            } else {
                onLog?.(error.message, 'error');
            }
        } finally {
            setConnecting(false);
        }
    };

    const handleDisconnect = () => {
        setPublicKey(null);
        onLog?.('Wallet disconnected', 'warn');
    };

    if (publicKey) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span className="wallet-address">{shortenAddress(publicKey)}</span>
                <button className="btn btn-sm btn-danger" onClick={handleDisconnect}>
                    ✕
                </button>
            </div>
        );
    }

    return (
        <button
            className="btn btn-wallet"
            onClick={handleConnect}
            disabled={connecting}
        >
            <span className="wallet-dot"></span>
            {connecting ? 'Connecting...' : 'Connect Wallet'}
        </button>
    );
}
