import { useState } from 'react';

export default function CreateCampaign({ publicKey, onCreated, onLog }) {
    const [form, setForm] = useState({
        title: '',
        description: '',
        targetAmount: '',
        durationDays: '7',
    });
    const [creating, setCreating] = useState(false);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!publicKey) {
            onLog?.('Please connect your wallet first', 'error');
            return;
        }

        if (!form.title || !form.description || !form.targetAmount) {
            onLog?.('Please fill all fields', 'error');
            return;
        }

        setCreating(true);
        try {
            onLog?.('Creating campaign...', 'info');

            // In demo mode, create a local campaign
            const campaign = {
                id: Date.now().toString(),
                title: form.title,
                description: form.description,
                targetAmount: Math.floor(parseFloat(form.targetAmount) * 10_000_000),
                totalRaised: 0,
                deadline: Math.floor(Date.now() / 1000) + parseInt(form.durationDays) * 86400,
                creator: publicKey,
                status: 'Active',
                backers: 0,
            };

            onLog?.(`Campaign "${form.title}" created successfully!`, 'success');
            onLog?.(`Target: ${form.targetAmount} XLM | Duration: ${form.durationDays} days`, 'info');

            onCreated?.(campaign);
            setForm({ title: '', description: '', targetAmount: '', durationDays: '7' });
        } catch (error) {
            onLog?.(error.message, 'error');
        } finally {
            setCreating(false);
        }
    };

    return (
        <div className="card fade-in" style={{ maxWidth: '600px', margin: '0 auto' }}>
            <h2 className="card-title">{'>'} Initialize New Campaign</h2>
            <p className="card-description">
                Deploy a new crowdfunding campaign to the Stellar network.
                Funds are held by the smart contract until the deadline.
            </p>

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label className="form-label">Campaign Title</label>
                    <input
                        className="form-input"
                        type="text"
                        name="title"
                        value={form.title}
                        onChange={handleChange}
                        placeholder="Enter campaign title..."
                    />
                </div>

                <div className="form-group">
                    <label className="form-label">Description</label>
                    <textarea
                        className="form-textarea"
                        name="description"
                        value={form.description}
                        onChange={handleChange}
                        placeholder="Describe your campaign..."
                    />
                </div>

                <div className="form-group">
                    <label className="form-label">Target Amount (XLM)</label>
                    <input
                        className="form-input"
                        type="number"
                        name="targetAmount"
                        value={form.targetAmount}
                        onChange={handleChange}
                        placeholder="100"
                        min="1"
                        step="0.01"
                    />
                </div>

                <div className="form-group">
                    <label className="form-label">Duration (Days)</label>
                    <input
                        className="form-input"
                        type="number"
                        name="durationDays"
                        value={form.durationDays}
                        onChange={handleChange}
                        min="1"
                        max="365"
                    />
                </div>

                <button
                    type="submit"
                    className="btn btn-primary btn-lg"
                    disabled={creating || !publicKey}
                    style={{ width: '100%' }}
                >
                    {creating ? (
                        <>
                            <span className="loading-spinner" style={{ marginRight: '8px' }}></span>
                            Deploying...
                        </>
                    ) : !publicKey ? (
                        '[ Connect Wallet First ]'
                    ) : (
                        '[ Deploy Campaign ]'
                    )}
                </button>
            </form>
        </div>
    );
}
