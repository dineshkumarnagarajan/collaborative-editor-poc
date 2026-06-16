class ConflictManager {
    resolve(currentDocument, incomingPatch, userId) {
        if (!currentDocument || !incomingPatch || !incomingPatch.fields) {
            return null;
        }

        const resolved = {
            id: currentDocument.id,
            fields: {},
        };

        Object.entries(incomingPatch.fields).forEach(([field, candidate]) => {
            const currentField = currentDocument.metadata.fields[field] || {
                value: null,
                updatedAt: 0,
            };

            const candidateTimestamp = candidate.updatedAt || Date.now();
            const currentTimestamp = currentField.updatedAt || 0;

            if (candidateTimestamp >= currentTimestamp) {
                resolved.fields[field] = {
                    value: candidate.value,
                    updatedAt: candidateTimestamp,
                    updatedBy: userId,
                };
            } else {
                resolved.fields[field] = currentField;
            }
        });

        return resolved;
    }
}

module.exports = { ConflictManager };
