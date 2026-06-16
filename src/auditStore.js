const fs = require('fs');
const path = require('path');

const auditFile = path.resolve(__dirname, '../audit-events.jsonl');

class AuditStore {
    constructor(filePath = auditFile) {
        this.filePath = filePath;
        this.ensureFile();
    }

    ensureFile() {
        if (!fs.existsSync(this.filePath)) {
            fs.writeFileSync(this.filePath, '', 'utf8');
        }
    }

    log(event) {
        const payload = {
            timestamp: new Date().toISOString(),
            ...event,
        };
        fs.appendFileSync(this.filePath, JSON.stringify(payload) + '\n', 'utf8');
        return payload;
    }

    readAll() {
        const content = fs.readFileSync(this.filePath, 'utf8').trim();
        if (!content) return [];
        return content.split('\n').map((line) => JSON.parse(line));
    }
}

module.exports = { AuditStore };
