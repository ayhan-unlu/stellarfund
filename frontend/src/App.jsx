import { useState, useCallback } from 'react';
import './index.css';
import MatrixRain from './components/MatrixRain';
import Hero from './components/Hero';
import WalletConnect from './components/WalletConnect';
import Dashboard from './components/Dashboard';
import CampaignCard from './components/CampaignCard';
import CampaignDetail from './components/CampaignDetail';
import CreateCampaign from './components/CreateCampaign';
import TerminalLog from './components/TerminalLog';

// Demo campaigns to showcase the UI
const DEMO_CAMPAIGNS = [
  {
    id: '1',
    title: 'Stellar DevTools SDK',
    description: 'Building open-source developer tools for the Stellar ecosystem. Includes CLI utilities, contract templates, and testing frameworks to accelerate Soroban development.',
    targetAmount: 5000_0000000,
    totalRaised: 3750_0000000,
    deadline: Math.floor(Date.now() / 1000) + 86400 * 12,
    creator: 'GDEMO1AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
    status: 'Active',
    backers: 28,
  },
  {
    id: '2',
    title: 'DeFi Education Hub',
    description: 'A free educational platform teaching DeFi concepts through interactive tutorials built on Stellar. Learn by building real smart contracts on Soroban.',
    targetAmount: 2000_0000000,
    totalRaised: 2150_0000000,
    deadline: Math.floor(Date.now() / 1000) - 86400,
    creator: 'GDEMO2AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
    status: 'Successful',
    backers: 45,
  },
  {
    id: '3',
    title: 'Cross-Chain Bridge',
    description: 'Developing a trustless bridge between Stellar and Ethereum networks, enabling seamless asset transfers and expanding the Stellar ecosystem reach.',
    targetAmount: 10000_0000000,
    totalRaised: 1200_0000000,
    deadline: Math.floor(Date.now() / 1000) + 86400 * 5,
    creator: 'GDEMO3AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
    status: 'Active',
    backers: 15,
  },
  {
    id: '4',
    title: 'Stellar NFT Marketplace',
    description: 'Building a gasless NFT marketplace on Stellar using Soroban smart contracts with AI art generation integration.',
    targetAmount: 3000_0000000,
    totalRaised: 800_0000000,
    deadline: Math.floor(Date.now() / 1000) - 86400 * 3,
    creator: 'GDEMO4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',
    status: 'Failed',
    backers: 12,
  },
];

export default function App() {
  const [publicKey, setPublicKey] = useState(null);
  const [currentPage, setCurrentPage] = useState('home');
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  const [campaigns, setCampaigns] = useState(DEMO_CAMPAIGNS);
  const [logs, setLogs] = useState([
    { time: '00:00:00', message: 'StellarFund v1.0.0 initialized', type: 'success' },
    { time: '00:00:01', message: 'Connected to Stellar Testnet RPC', type: 'success' },
    { time: '00:00:02', message: 'Awaiting wallet connection...', type: 'info' },
  ]);

  const addLog = useCallback((message, type = 'info') => {
    const now = new Date();
    const time = now.toTimeString().slice(0, 8);
    setLogs(prev => [...prev.slice(-20), { time, message, type }]);
  }, []);

  const handleCampaignClick = (campaign) => {
    setSelectedCampaign(campaign);
    setCurrentPage('detail');
  };

  const handleCampaignCreated = (campaign) => {
    setCampaigns(prev => [campaign, ...prev]);
    setCurrentPage('home');
  };

  const handleFund = (campaignId, amountStroops) => {
    setCampaigns(prev => prev.map(c => {
      if (c.id === campaignId) {
        return {
          ...c,
          totalRaised: c.totalRaised + amountStroops,
          backers: (c.backers || 0) + 1,
        };
      }
      return c;
    }));
    // Update selected campaign too
    if (selectedCampaign?.id === campaignId) {
      setSelectedCampaign(prev => ({
        ...prev,
        totalRaised: prev.totalRaised + amountStroops,
        backers: (prev.backers || 0) + 1,
      }));
    }
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'create':
        return (
          <CreateCampaign
            publicKey={publicKey}
            onCreated={handleCampaignCreated}
            onLog={addLog}
          />
        );
      case 'detail':
        return selectedCampaign ? (
          <CampaignDetail
            campaign={selectedCampaign}
            publicKey={publicKey}
            onBack={() => setCurrentPage('home')}
            onFund={handleFund}
            onLog={addLog}
          />
        ) : null;
      case 'home':
      default:
        return (
          <>
            <Hero />
            <Dashboard campaigns={campaigns} />

            <div className="section-header">
              <h2 className="section-title">{'>'} Active Campaigns</h2>
              <button
                className="btn btn-primary"
                onClick={() => setCurrentPage('create')}
              >
                [ + New Campaign ]
              </button>
            </div>

            <div className="campaigns-grid">
              {campaigns.map((campaign) => (
                <CampaignCard
                  key={campaign.id}
                  campaign={campaign}
                  onClick={() => handleCampaignClick(campaign)}
                />
              ))}
            </div>

            {campaigns.length === 0 && (
              <div className="empty-state">
                <div className="empty-state-icon">📡</div>
                <div className="empty-state-text">
                  No campaigns found. Be the first to create one.
                </div>
                <button
                  className="btn btn-primary"
                  onClick={() => setCurrentPage('create')}
                >
                  [ Initialize Campaign ]
                </button>
              </div>
            )}

            <TerminalLog logs={logs} />
          </>
        );
    }
  };

  return (
    <>
      <MatrixRain />
      <div className="scanline-overlay" />

      <div className="app-container">
        <nav className="navbar">
          <div className="navbar-brand" onClick={() => setCurrentPage('home')} style={{ cursor: 'pointer' }}>
            <span className="logo-icon">◉</span>
            StellarFund
          </div>

          <div className="navbar-links">
            <button
              className={`nav-link ${currentPage === 'home' ? 'active' : ''}`}
              onClick={() => setCurrentPage('home')}
            >
              Campaigns
            </button>
            <button
              className={`nav-link ${currentPage === 'create' ? 'active' : ''}`}
              onClick={() => setCurrentPage('create')}
            >
              Create
            </button>
            <WalletConnect
              publicKey={publicKey}
              setPublicKey={setPublicKey}
              onLog={addLog}
            />
          </div>
        </nav>

        <main className="main-content">
          {renderPage()}
        </main>

        <footer className="footer">
          Built on <a href="https://stellar.org" target="_blank" rel="noopener noreferrer">Stellar</a> •
          Powered by <a href="https://soroban.stellar.org" target="_blank" rel="noopener noreferrer">Soroban</a> Smart Contracts •
          StellarFund © 2025
        </footer>
      </div>
    </>
  );
}
