import { formatXlm } from '../lib/stellar';

export default function CampaignCard({ campaign, onClick }) {
    const progress = campaign.targetAmount > 0
        ? Math.min((Number(campaign.totalRaised) / Number(campaign.targetAmount)) * 100, 100)
        : 0;

    const getStatusClass = () => {
        switch (campaign.status) {
            case 'Active': return 'status-active';
            case 'Successful': return 'status-successful';
            case 'Failed': return 'status-failed';
            default: return 'status-active';
        }
    };

    const getTimeRemaining = () => {
        if (campaign.status !== 'Active') return campaign.status;
        const now = Math.floor(Date.now() / 1000);
        const remaining = campaign.deadline - now;
        if (remaining <= 0) return 'Ended';
        const days = Math.floor(remaining / 86400);
        const hours = Math.floor((remaining % 86400) / 3600);
        if (days > 0) return `${days}d ${hours}h left`;
        const mins = Math.floor((remaining % 3600) / 60);
        return `${hours}h ${mins}m left`;
    };

    return (
        <div className="card campaign-card fade-in" onClick={onClick}>
            <div className="campaign-header">
                <h3 className="card-title">{campaign.title}</h3>
                <span className={`campaign-status ${getStatusClass()}`}>
                    {campaign.status}
                </span>
            </div>
            <p className="card-description">{campaign.description}</p>

            <div className="progress-container">
                <div className="progress-bar">
                    <div
                        className="progress-fill"
                        style={{ width: `${progress}%` }}
                    />
                </div>
                <div className="progress-info">
                    <span>{formatXlm(campaign.totalRaised)} / {formatXlm(campaign.targetAmount)} XLM</span>
                    <span className="progress-percent">{progress.toFixed(1)}%</span>
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--matrix-text-muted)' }}>
                <span>⏱ {getTimeRemaining()}</span>
                <span>👥 {campaign.backers || 0} backers</span>
            </div>
        </div>
    );
}
