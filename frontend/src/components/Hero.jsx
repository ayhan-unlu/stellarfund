import { useState, useEffect } from 'react';

export default function Hero() {
    const [displayText, setDisplayText] = useState('');
    const fullText = '> Decentralized crowdfunding on the Stellar network_';

    useEffect(() => {
        let index = 0;
        const timer = setInterval(() => {
            if (index <= fullText.length) {
                setDisplayText(fullText.slice(0, index));
                index++;
            } else {
                clearInterval(timer);
            }
        }, 45);
        return () => clearInterval(timer);
    }, []);

    return (
        <section className="hero">
            <h1 className="hero-title">StellarFund</h1>
            <p className="hero-subtitle">
                Fund the future. Powered by Stellar smart contracts.
                <br />
                Transparent. Trustless. Unstoppable.
            </p>
            <div className="hero-typing">{displayText}</div>
        </section>
    );
}
