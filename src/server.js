const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const { TenantStore } = require('./tenantStore');
const { ConflictManager } = require('./conflictManager');
const { MockWebSocketGateway, MockCloudWatchLogger, AuditStore } = require('./mockAwsServices');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST'],
    },
});

const tenantStore = new TenantStore();
const conflictManager = new ConflictManager();
const auditStore = new AuditStore();
const gateway = new MockWebSocketGateway(io);
const logger = new MockCloudWatchLogger();
const tenantActiveUsers = new Map();
const CURSOR_IDLE_MS = 3000;

function broadcastActiveUsers(tenantId) {
    const users = tenantActiveUsers.get(tenantId);
    if (!users) return;

    const now = Date.now();
    const activeUsers = [];

    for (const [socketId, user] of users.entries()) {
        if (user.cursor && now - user.cursor.lastSeen > CURSOR_IDLE_MS) {
            user.cursor = null;
            users.set(socketId, user);
        }
        if (user.cursor) {
            activeUsers.push({ userId: user.userId, cursor: { x: user.cursor.x, y: user.cursor.y } });
        }
    }

    gateway.broadcastToTenant(tenantId, 'active-users', activeUsers);
}

app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

app.get('/tenants/:tenantId/documents', (req, res) => {
    const documents = tenantStore.listDocuments(req.params.tenantId);
    res.json(documents);
});

app.get('/tenants/:tenantId/documents/:docId', (req, res) => {
    const document = tenantStore.getDocument(req.params.tenantId, req.params.docId);
    if (!document) {
        return res.status(404).json({ error: 'Document not found' });
    }
    res.json(document);
});

io.use((socket, next) => {
    const { tenantId, userId } = socket.handshake.query;
    if (!tenantId || !userId) {
        return next(new Error('tenantId and userId are required'));
    }
    socket.tenantId = tenantId;
    socket.userId = userId;
    next();
});

io.on('connection', (socket) => {
    const { tenantId, userId } = socket;
    socket.join(tenantId);

    const users = tenantActiveUsers.get(tenantId) || new Map();
    users.set(socket.id, { userId, cursor: null });
    tenantActiveUsers.set(tenantId, users);
    gateway.broadcastToTenant(tenantId, 'active-users', Array.from(users.values()));

    auditStore.log({
        eventType: 'connection',
        tenantId,
        userId,
        socketId: socket.id,
    });

    logger.log('info', 'User connected', { tenantId, userId, socketId: socket.id });

    socket.on('document-edit', (payload) => {
        const document = tenantStore.getDocument(tenantId, payload.docId);
        if (!document) {
            socket.emit('error', { message: 'Document not found' });
            return;
        }

        const resolved = conflictManager.resolve(document, payload.patch, userId);
        if (!resolved) {
            socket.emit('error', { message: 'Invalid patch' });
            return;
        }

        const updated = tenantStore.applyPatch(tenantId, payload.docId, resolved);

        auditStore.log({
            eventType: 'document-edit',
            tenantId,
            userId,
            docId: payload.docId,
            patch: resolved,
            socketId: socket.id,
        });

        gateway.broadcastToTenant(tenantId, 'document-updated', {
            docId: payload.docId,
            updated,
        });
    });

    socket.on('cursor-update', (payload) => {
        const users = tenantActiveUsers.get(tenantId);
        if (!users) return;

        const userEntry = users.get(socket.id);
        if (!userEntry) return;

        userEntry.cursor = payload.cursor ? { ...payload.cursor, lastSeen: Date.now() } : null;
        users.set(socket.id, userEntry);

        auditStore.log({
            eventType: 'cursor-update',
            tenantId,
            userId,
            socketId: socket.id,
            cursor: userEntry.cursor,
        });

        broadcastActiveUsers(tenantId);
    });

    socket.on('disconnect', (reason) => {
        const users = tenantActiveUsers.get(tenantId);
        if (users) {
            users.delete(socket.id);
            broadcastActiveUsers(tenantId);
        }

        auditStore.log({
            eventType: 'disconnect',
            tenantId,
            userId,
            reason,
            socketId: socket.id,
        });
        logger.log('info', 'User disconnected', { tenantId, userId, reason, socketId: socket.id });
    });
});

const port = process.env.PORT || 4000;
server.listen(port, () => {
    logger.log('info', 'Mock collaboration service started', { port });
    console.log(`Server listening on http://localhost:${port}`);
});
