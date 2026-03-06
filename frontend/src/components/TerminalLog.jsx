export default function TerminalLog({ logs }) {
    if (!logs || logs.length === 0) return null;

    return (
        <div className="terminal-log" style={{ marginTop: 'var(--space-xl)' }}>
            <div style={{ marginBottom: '8px', color: 'var(--matrix-text-muted)', fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '2px' }}>
                {'>'} System Log
            </div>
            {logs.map((log, i) => (
                <div key={i} className="log-entry">
                    <span className="log-time">[{log.time}]</span>
                    <span className={`log-${log.type}`}>{log.message}</span>
                </div>
            ))}
        </div>
    );
}
