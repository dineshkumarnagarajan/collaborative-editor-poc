const { v4: uuidv4 } = require('uuid');

class TenantStore {
    constructor() {
        this.tenants = new Map();
        this.seedSampleData();
    }

    seedSampleData() {
        this.createTenant('tenant-alpha');
        this.createTenant('tenant-bravo');
    }

    createTenant(tenantId) {
        if (this.tenants.has(tenantId)) return;

        this.tenants.set(tenantId, {
            documents: new Map(),
        });

        const docId = uuidv4();
        this.tenants.get(tenantId).documents.set(docId, {
            id: docId,
            title: 'Welcome Document',
            content: {
                body: 'This is the initial document state for tenant ' + tenantId,
            },
            metadata: {
                version: 1,
                lastUpdated: Date.now(),
                fields: {
                    title: { value: 'Welcome Document', updatedAt: Date.now() },
                    body: { value: 'This is the initial document state for tenant ' + tenantId, updatedAt: Date.now() },
                },
            },
        });
    }

    listDocuments(tenantId) {
        const tenant = this.tenants.get(tenantId);
        if (!tenant) return [];
        return Array.from(tenant.documents.values());
    }

    getDocument(tenantId, docId) {
        const tenant = this.tenants.get(tenantId);
        if (!tenant) return null;
        return tenant.documents.get(docId) || null;
    }

    applyPatch(tenantId, docId, patch) {
        const document = this.getDocument(tenantId, docId);
        if (!document) return null;

        Object.entries(patch.fields || {}).forEach(([field, fieldValue]) => {
            document.content[field] = fieldValue.value;
            document.metadata.fields[field] = {
                value: fieldValue.value,
                updatedAt: fieldValue.updatedAt,
                updatedBy: fieldValue.updatedBy,
            };
        });

        document.metadata.version += 1;
        document.metadata.lastUpdated = Date.now();
        return document;
    }
}

module.exports = { TenantStore };
