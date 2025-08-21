const Database = require('better-sqlite3');
const path = require('path');

class FileDatabase {
    constructor() {
        this.db = null;
        this.dbPath = path.join(__dirname, 'files.db');
    }

    init() {
        try {
            this.db = new Database(this.dbPath);
            
            // Create files table
            this.db.exec(`
                CREATE TABLE IF NOT EXISTS files (
                    id TEXT PRIMARY KEY,
                    filename TEXT NOT NULL,
                    filepath TEXT NOT NULL,
                    filesize INTEGER NOT NULL,
                    status TEXT NOT NULL DEFAULT 'uploading',
                    progress INTEGER DEFAULT 0,
                    created_at TEXT NOT NULL
                )
            `);

            // Create parsed_content table
            this.db.exec(`
                CREATE TABLE IF NOT EXISTS parsed_content (
                    file_id TEXT PRIMARY KEY,
                    content TEXT NOT NULL,
                    parsed_at TEXT NOT NULL,
                    FOREIGN KEY (file_id) REFERENCES files (id) ON DELETE CASCADE
                )
            `);

            console.log('✅ Database initialized successfully');
        } catch (error) {
            console.error('❌ Database initialization failed:', error);
            throw error;
        }
    }

    insertFile(fileData) {
        const stmt = this.db.prepare(`
            INSERT INTO files (id, filename, filepath, filesize, status, progress, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `);
        
        return stmt.run(
            fileData.id,
            fileData.filename,
            fileData.filepath,
            fileData.filesize,
            fileData.status,
            fileData.progress,
            fileData.created_at
        );
    }

    getFile(fileId) {
        const stmt = this.db.prepare('SELECT * FROM files WHERE id = ?');
        return stmt.get(fileId);
    }

    getAllFiles() {
        const stmt = this.db.prepare('SELECT * FROM files ORDER BY created_at DESC');
        return stmt.all();
    }

    updateFileStatus(fileId, status) {
        const stmt = this.db.prepare('UPDATE files SET status = ? WHERE id = ?');
        return stmt.run(status, fileId);
    }

    updateFileProgress(fileId, progress) {
        const stmt = this.db.prepare('UPDATE files SET progress = ? WHERE id = ?');
        return stmt.run(progress, fileId);
    }

    deleteFile(fileId) {
        const stmt = this.db.prepare('DELETE FROM files WHERE id = ?');
        return stmt.run(fileId);
    }

    insertParsedContent(fileId, content) {
        const stmt = this.db.prepare(`
            INSERT OR REPLACE INTO parsed_content (file_id, content, parsed_at)
            VALUES (?, ?, ?)
        `);
        
        return stmt.run(
            fileId,
            JSON.stringify(content),
            new Date().toISOString()
        );
    }

    getParsedContent(fileId) {
        const stmt = this.db.prepare('SELECT content FROM parsed_content WHERE file_id = ?');
        const result = stmt.get(fileId);
        return result ? JSON.parse(result.content) : null;
    }

    deleteParsedContent(fileId) {
        const stmt = this.db.prepare('DELETE FROM parsed_content WHERE file_id = ?');
        return stmt.run(fileId);
    }

    close() {
        if (this.db) {
            this.db.close();
        }
    }
}

module.exports = FileDatabase;
