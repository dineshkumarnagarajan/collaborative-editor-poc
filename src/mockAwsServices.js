const { AuditStore } = require('./auditStore');

class MockWebSocketGateway {
    constructor(io) {
        this.io = io;
    }

    broadcastToTenant(tenantId, event, payload) {
        this.io.to(tenantId).emit(event, payload);
    }
}

class MockDynamoDB {
    constructor() {
        this.storage = new Map();
    }

    putItem(key, item) {
        this.storage.set(key, JSON.stringify(item));
        return item;
    }

    getItem(key) {
        const value = this.storage.get(key);
        return value ? JSON.parse(value) : null;
    }
}

class MockCloudWatchLogger {
    log(level, message, meta = {}) {
        const timestamp = new Date().toISOString();
        console.log(`[${timestamp}] [${level.toUpperCase()}] ${message}`, meta);
    }
}

module.exports = {
    MockWebSocketGateway,
    MockDynamoDB,
    MockCloudWatchLogger,
    AuditStore,
};
