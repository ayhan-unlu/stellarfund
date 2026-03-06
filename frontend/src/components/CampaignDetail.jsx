import { useState } from 'react';
import { formatXlm, shortenAddress } from '../lib/stellar';

export default function CampaignDetail({ campaign, publicKey, onBack, onFund, onLog }) {
    const [fundAmount, setFundAmount] = useState('');
    const [funding, setFunding] = useState(false);

    const progress = campaign.targetAmount > 0
        ? Math.min((Number(campaign.totalRaised) / Number(campaign.targetAmount)) * 100, 100)
        : 0;

    const isCreator = publicKey && campaign.creator === publicKey;

    const getTimeRemaining = () => {
        const now = Math.floor(Date.now() / 1000);
        const remaining = campaign.deadline - now;
        if (remaining <= 0) return 'Campaign Ended';
        const days = Math.floor(remaining / 86400);
        const hours = Math.floor((remaining % 86400) / 3600);
        const mins = Math.floor((remaining % 3600) / 60);
        return `${days}d ${hours}h ${mins}m remaining`;
    };

    const handleFund = async () => {
        if (!publicKey) {
            onLog?.('Connect wallet to fund', 'error');
            return;
        }
        if (!fundAmount || parseFloat(fundAmount) <= 0) {
            onLog?.('Enter a valid amount', 'error');
            return;
        }

        setFunding(true);
        try {
            const amountStroops = Math.floor(parseFloat(fundAmount) * 10_000_000);
            onLog?.(`Funding ${fundAmount} XLM to "${campaign.title}"...`, 'info');

            onFund?.(campaign.id, amountStroops);
            onLog?.(`Successfully pledged ${fundAmount} XLM!`, 'success');
            setFundAmount('');
        } catch (error) {
            onLog?.(error.message, 'error');
        } finally {
            setFunding(false);
        }
    };

    return (
        <div className="campaign-detail fade-in">
            <button className="back-link" onClick={onBack}>
                ← Back to Campaigns
            </button>

            <div className="card">
                <div className="campaign-header">
                    <h2 className="card-title" style={{ fontSize: '1.5rem' }}>{campaign.title}</h2>
                    <span className={`campaign-status ${campaign.status === 'Active' ? 'status-active' :
                            campaign.status === 'Successful' ? 'status-successful' : 'status-failed'
                        }`}>
                        {campaign.status}
                    </span>
                </div>

                <p className="card-description" style={{ fontSize: '0.95rem', lineHeight: '1.8' }}>
                    {campaign.description}
                </p>

                <div className="campaign-meta">
                    <div className="meta-item">
                        <div className="meta-value">{formatXlm(campaign.totalRaised)}</div>
                        <div className="meta-label">XLM Raised</div>
                    </div>
                    <div className="meta-item">
                        <div className="meta-value">{formatXlm(campaign.targetAmount)}</div>
                        <div className="meta-label">XLM Target</div>
                    </div>
                    <div className="meta-item">
                        <div className="meta-value">{progress.toFixed(1)}%</div>
                        <div className="meta-label">Funded</div>
                    </div>
                    <div className="meta-item">
                        <div className="meta-value">{campaign.backers || 0}</div>
                        <div className="meta-label">Backers</div>
                    </div>
                </div>

                <div className="progress-container">
                    <div className="progress-bar" style={{ height: '10px' }}>
                        <div className="progress-fill" style={{ width: `${progress}%` }} />
                    </div>
                    <div className="progress-info" style={{ marginTop: '8px' }}>
                        <span>⏱ {getTimeRemaining()}</span>
                        <span>Creator: {shortenAddress(campaign.creator)}</span>
                    </div>
                </div>

                {campaign.status === 'Active' && !isCreator && (
                    <div className="fund-section">
                        <h3>{'>'} Fund This Campaign</h3>
                        <div className="fund-input-row">
                            <input
                                className="form-input"
                                type="number"
                                value={fundAmount}
                                onChange={(e) => setFundAmount(e.target.value)}
                                placeholder="Amount in XLM"
                                min="0.01"
                                step="0.01"
                            />
                            <button
                                className="btn btn-primary"
                                onClick={handleFund}
                                disabled={funding || !publicKey}
                            >
                                {funding ? 'Processing...' : !publicKey ? 'Connect Wallet' : '[ Fund ]'}
                            </button>
                        </div>
                    </div>
                )}

                {isCreator && campaign.status === 'Successful' && (
                    <div className="fund-section">
                        <h3>{'>'} Withdraw Funds</h3>
                        <p className="card-description">
                            Campaign successful! You can now withdraw {formatXlm(campaign.totalRaised)} XLM.
                        </p>
                        <button className="btn btn-primary btn-lg" style={{ width: '100%' }}>
                            [ Withdraw Funds ]
                        </button>
                    </div>
                )}

                {!isCreator && campaign.status === 'Failed' && (
                    <div className="fund-section">
                        <h3>{'>'} Claim Refund</h3>
                        <p className="card-description">
                            Campaign did not reach its goal. You can reclaim your pledge.
                        </p>
                        <button className="btn btn-danger btn-lg" style={{ width: '100%' }}>
                            [ Claim Refund ]
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
