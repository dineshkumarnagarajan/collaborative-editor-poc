const { io } = require('socket.io-client');

const tenantId = 'tenant-alpha';
const userId = 'user-123';
const docId = process.argv[2];

if (!docId) {
    console.error('Usage: node src/client-example.js <docId>');
    process.exit(1);
}

const socket = io('http://localhost:4000', {
    query: { tenantId, userId },
});

socket.on('connect', () => {
    console.log('Connected to collaboration gateway', socket.id);
    const patch = {
        docId,
        patch: {
            fields: {
                body: {
                    value: 'Updated content from local client',
                    updatedAt: Date.now(),
                },
            },
        },
    };
    socket.emit('document-edit', patch);
});

socket.on('document-updated', (data) => {
    console.log('Document updated:', data);
    socket.disconnect();
});

socket.on('error', (err) => {
    console.error('Error from server', err);
});
