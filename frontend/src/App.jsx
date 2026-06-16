import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:4000';
const TENANT_ID = 'tenant-alpha';

function getUserId() {
    const params = new URLSearchParams(window.location.search);
    const queryUser = params.get('userId');

    if (queryUser) {
        localStorage.setItem('collab-user-id', queryUser);
        return queryUser;
    }

    const stored = localStorage.getItem('collab-user-id');
    if (stored) return stored;

    const randomId = `user-${Math.floor(1000 + Math.random() * 9000)}`;
    localStorage.setItem('collab-user-id', randomId);
    return randomId;
}

const USER_ID = getUserId();

function App() {
    const [doc, setDoc] = useState(null);
    const [docBody, setDocBody] = useState('');
    const [socket, setSocket] = useState(null);
    const [status, setStatus] = useState('disconnected');
    const [activeUsers, setActiveUsers] = useState([]);
    const typingTimeout = useRef(null);

    useEffect(() => {
        const client = io(SERVER_URL, {
            query: { tenantId: TENANT_ID, userId: USER_ID },
        });

        client.on('connect', () => setStatus('connected'));
        client.on('disconnect', () => setStatus('disconnected'));

        client.on('document-updated', (payload) => {
            setDoc(payload.updated);
            setDocBody(payload.updated.content.body);
        });

        client.on('active-users', (users) => {
            setActiveUsers(users.filter((user) => user.userId !== USER_ID));
        });

        client.on('error', (error) => console.error('Socket error', error));

        setSocket(client);
        return () => client.disconnect();
    }, []);

    useEffect(() => {
        async function loadDocument() {
            const response = await fetch(`${SERVER_URL}/tenants/${TENANT_ID}/documents`);
            const documents = await response.json();
            const firstDoc = documents[0] || null;
            setDoc(firstDoc);
            setDocBody(firstDoc?.content?.body || '');
        }

        loadDocument();
    }, []);

    const emitPatch = (value) => {
        if (!socket || !doc) return;

        const patch = {
            docId: doc.id,
            patch: {
                fields: {
                    body: {
                        value,
                        updatedAt: Date.now(),
                    },
                },
            },
        };

        socket.emit('document-edit', patch);
    };

    const handleBodyChange = (value) => {
        setDocBody(value);
        if (typingTimeout.current) {
            clearTimeout(typingTimeout.current);
        }

        typingTimeout.current = setTimeout(() => emitPatch(value), 180);
    };

    const handleMouseMove = (event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const cursor = {
            x: event.clientX - rect.left,
            y: event.clientY - rect.top,
        };

        if (socket) {
            socket.emit('cursor-update', { cursor });
        }
    };

    return (
        <div className="app">
            <header className="hero">
                <div className="hero-copy">
                    <h1>Collaborative editor proof of concept</h1>
                    <p>Shared document editing with presence and cursor updates.</p>
                </div>

                <div className="hero-metrics">
                    <div className="metric-card">
                        <span className="metric-label">Tenant</span>
                        <strong>{TENANT_ID}</strong>
                    </div>
                    <div className="metric-card">
                        <span className="metric-label">You</span>
                        <strong>{USER_ID}</strong>
                    </div>
                    <div className={`metric-card metric-${status}`}>
                        <span className="metric-label">Connection</span>
                        <strong>{status}</strong>
                    </div>
                </div>
            </header>

            <section className="workspace">
                <aside className="sidebar">
                    <div className="panel">
                        <h2>Collaborators online</h2>
                        {activeUsers.length > 0 ? (
                            <ul className="user-list">
                                {activeUsers.map((user) => (
                                    <li key={user.userId}>{user.userId}</li>
                                ))}
                            </ul>
                        ) : (
                            <p className="muted">No other collaborators are active right now.</p>
                        )}
                    </div>
                </aside>

                <main className="editor-pane" onMouseMove={handleMouseMove}>
                    <div className="editor-header">
                        <div>
                            <p className="section-label">Shared document</p>
                            <h2>{doc?.title || 'Loading document...'}</h2>
                        </div>
                        <p className="editor-note">
                            Live edits are broadcasted.
                        </p>
                    </div>

                    <div className="cursor-layer">
                        {activeUsers
                            .filter((user) => user.cursor)
                            .map((user) => (
                                <div
                                    key={user.userId}
                                    className="cursor-bubble"
                                    style={{ left: user.cursor.x, top: user.cursor.y }}
                                >
                                    {user.userId}
                                </div>
                            ))}
                    </div>

                    <textarea
                        value={docBody}
                        onChange={(e) => handleBodyChange(e.target.value)}
                        placeholder="Start typing to collaborate in real time"
                        rows={16}
                    />
                </main>
            </section>
        </div>
    );
}

export default App;
