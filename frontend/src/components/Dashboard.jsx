import { formatXlm } from '../lib/stellar';

export default function Dashboard({ campaigns }) {
    const totalCampaigns = campaigns.length;
    const totalRaised = campaigns.reduce((sum, c) => sum + Number(c.totalRaised), 0);
    const activeCampaigns = campaigns.filter(c => c.status === 'Active').length;
    const totalBackers = campaigns.reduce((sum, c) => sum + (c.backers || 0), 0);

    return (
        <div className="stats-grid fade-in">
            <div className="card stat-card">
                <div className="stat-value">{totalCampaigns}</div>
                <div className="stat-label">Total Campaigns</div>
            </div>
            <div className="card stat-card">
                <div className="stat-value">{formatXlm(totalRaised)}</div>
                <div className="stat-label">XLM Raised</div>
            </div>
            <div className="card stat-card">
                <div className="stat-value">{activeCampaigns}</div>
                <div className="stat-label">Active</div>
            </div>
            <div className="card stat-card">
                <div className="stat-value">{totalBackers}</div>
                <div className="stat-label">Total Backers</div>
            </div>
        </div>
    );
}
