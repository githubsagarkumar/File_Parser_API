const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const Database = require('./db');
const { parseCSV } = require('./parser');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        const fileId = uuidv4();
        const ext = path.extname(file.originalname);
        cb(null, `${fileId}${ext}`);
    }
});

const upload = multer({ 
    storage: storage,
    limits: {
        fileSize: 100 * 1024 * 1024 // 100MB limit
    }
});

// Initialize database
const db = new Database();
db.init();

// File upload progress tracking
const uploadProgress = new Map();

// 1. File Upload API - POST /files
app.post('/files', upload.single('file'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const fileId = path.parse(req.file.filename).name;
        const fileData = {
            id: fileId,
            filename: req.file.originalname,
            filepath: req.file.path,
            filesize: req.file.size,
            status: 'uploading',
            progress: 0,
            created_at: new Date().toISOString()
        };

        // Save file metadata to database
        db.insertFile(fileData);

        // Initialize progress tracking
        uploadProgress.set(fileId, {
            status: 'uploading',
            progress: 0
        });

        // Persist initial progress
        try { db.updateFileProgress(fileId, 0); } catch (_) {}

        // Simulate upload progress
        simulateUploadProgress(fileId);

        res.status(201).json({
            message: 'File uploaded successfully',
            file_id: fileId,
            filename: req.file.originalname
        });

    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ error: 'Upload failed' });
    }
});

// 2. File Upload Progress API - GET /files/{file_id}/progress
app.get('/files/:fileId/progress', (req, res) => {
    try {
        const { fileId } = req.params;
        const progress = uploadProgress.get(fileId);

        if (!progress) {
            return res.status(404).json({ error: 'File not found' });
        }

        res.json({
            file_id: fileId,
            status: progress.status,
            progress: progress.progress
        });

    } catch (error) {
        console.error('Progress error:', error);
        res.status(500).json({ error: 'Failed to get progress' });
    }
});

// 3. Get File Content API - GET /files/{file_id}
app.get('/files/:fileId', async (req, res) => {
    try {
        const { fileId } = req.params;
        const file = db.getFile(fileId);

        if (!file) {
            return res.status(404).json({ error: 'File not found' });
        }

        if (file.status === 'ready') {
            const parsedContent = db.getParsedContent(fileId);
            res.json({
                file_id: fileId,
                filename: file.filename,
                status: file.status,
                parsed_content: parsedContent
            });
        } else {
            res.json({
                message: 'File upload or processing in progress. Please try again later.',
                status: file.status,
                progress: uploadProgress.get(fileId)?.progress || 0
            });
        }

    } catch (error) {
        console.error('Get file error:', error);
        res.status(500).json({ error: 'Failed to get file' });
    }
});

// 4. List Files API - GET /files
app.get('/files', (req, res) => {
    try {
        const files = db.getAllFiles();
        res.json(files);
    } catch (error) {
        console.error('List files error:', error);
        res.status(500).json({ error: 'Failed to list files' });
    }
});

// 5. Delete File API - DELETE /files/{file_id}
app.delete('/files/:fileId', (req, res) => {
    try {
        const { fileId } = req.params;
        const file = db.getFile(fileId);

        if (!file) {
            return res.status(404).json({ error: 'File not found' });
        }

        // Delete physical file
        if (fs.existsSync(file.filepath)) {
            fs.unlinkSync(file.filepath);
        }

        // Remove from database
        db.deleteFile(fileId);

        // Remove from progress tracking
        uploadProgress.delete(fileId);

        res.json({ message: 'File deleted successfully' });

    } catch (error) {
        console.error('Delete error:', error);
        res.status(500).json({ error: 'Failed to delete file' });
    }
});

// Helper function to simulate upload and processing progress
function simulateUploadProgress(fileId) {
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 15;
        
        if (progress >= 100) {
            progress = 100;
            uploadProgress.set(fileId, { status: 'processing', progress: 100 });
            try { db.updateFileProgress(fileId, 100); } catch (_) {}
            
            // Start file parsing
            processFile(fileId);
            clearInterval(interval);
        } else {
            const rounded = Math.round(progress);
            uploadProgress.set(fileId, { status: 'uploading', progress: rounded });
            try { db.updateFileProgress(fileId, rounded); } catch (_) {}
        }
    }, 500);
}

// Helper function to process uploaded file
async function processFile(fileId) {
    try {
        const file = db.getFile(fileId);
        if (!file) return;

        // Update status to processing
        db.updateFileStatus(fileId, 'processing');
        db.updateFileProgress(fileId, 0);
        uploadProgress.set(fileId, { status: 'processing', progress: 0 });

        // Simulate processing time
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Parse CSV file
        const parsedContent = await parseCSV(file.filepath);
        
        // Store parsed content
        db.insertParsedContent(fileId, parsedContent);

        // Update status to ready
        db.updateFileStatus(fileId, 'ready');
        db.updateFileProgress(fileId, 100);
        uploadProgress.set(fileId, { status: 'ready', progress: 100 });

    } catch (error) {
        console.error('Processing error:', error);
        db.updateFileStatus(fileId, 'failed');
        db.updateFileProgress(fileId, 0);
        uploadProgress.set(fileId, { status: 'failed', progress: 0 });
    }
}

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 File Parser API server running on port ${PORT}`);
    console.log(`📁 Uploads directory: ${uploadsDir}`);
    console.log(`🔗 Health check: http://localhost:${PORT}/health`);
});

module.exports = app;
