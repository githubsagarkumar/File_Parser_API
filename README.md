# File Parser CRUD API with Progress Tracking

A robust backend application that supports uploading, storing, parsing, and retrieving files with real-time progress tracking for large uploads. Built with Express.js, SQLite, and streaming file processing.

## 🚀 Features

- **File Upload API** with progress tracking
- **Real-time Progress Monitoring** for uploads and processing
- **CSV File Parsing** with structured data extraction
- **CRUD Operations** for file management
- **SQLite Database** for persistent storage
- **Large File Support** (up to 100MB)
- **Async Processing** with background workers
- **RESTful API Design**

## 📋 Requirements

- Node.js (v14 or higher)
- npm or yarn

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ProgressTracking
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   # Development mode (Windows PowerShell)
   npm run dev
   # Or start directly
   node server.js

   # Production mode
   npm start
   ```

The server will start on `http://localhost:3000` (check console log; if you see 3001, use that port)

## 📚 API Documentation

### Base URL
```
http://localhost:3000
```

### 1. File Upload API

**Endpoint:** `POST /files`

**Description:** Upload a file with progress tracking

**Content-Type:** `multipart/form-data`

**Request Body:**
- `file`: The file to upload (CSV, Excel, PDF supported)

**Response:**
```json
{
  "message": "File uploaded successfully",
  "file_id": "uuid-string",
  "filename": "example.csv"
}
```

**cURL Example:**
```powershell
curl -X POST http://localhost:3000/files -F "file=@examples\sample.csv"
```

### 2. File Upload Progress API

**Endpoint:** `GET /files/{file_id}/progress`

**Description:** Get real-time upload and processing progress

**Response:**
```json
{
  "file_id": "uuid-string",
  "status": "uploading",
  "progress": 42
}
```

**Status Values:**
- `uploading`: File is being uploaded
- `processing`: File is being parsed
- `ready`: File is ready for retrieval
- `failed`: Processing failed

**cURL Example:**
```bash
curl http://localhost:3000/files/uuid-string/progress
```

### 3. Get File Content API

**Endpoint:** `GET /files/{file_id}`

**Description:** Retrieve parsed file content

**Response (if ready):**
```json
{
  "file_id": "uuid-string",
  "filename": "example.csv",
  "status": "ready",
  "parsed_content": [
    {
      "column1": "value1",
      "column2": "value2"
    }
  ]
}
```

**Response (if processing):**
```json
{
  "message": "File upload or processing in progress. Please try again later.",
  "status": "processing",
  "progress": 75
}
```

**cURL Example:**
```bash
curl http://localhost:3000/files/uuid-string
```

### 4. List Files API

**Endpoint:** `GET /files`

**Description:** Get all uploaded files with metadata

**Response:**
```json
[
  {
    "id": "uuid-string",
    "filename": "example.csv",
    "filepath": "/uploads/uuid-string.csv",
    "filesize": 1024,
    "status": "ready",
    "progress": 100,
    "created_at": "2024-01-01T00:00:00.000Z"
  }
]
```

**cURL Example:**
```bash
curl http://localhost:3000/files
```

### 5. Delete File API

**Endpoint:** `DELETE /files/{file_id}`

**Description:** Delete a file and its parsed content

**Response:**
```json
{
  "message": "File deleted successfully"
}
```

**cURL Example:**
```bash
curl -X DELETE http://localhost:3000/files/uuid-string
```

### 6. Health Check API

**Endpoint:** `GET /health`

**Description:** Check server status

**Response:**
```json
{
  "status": "OK",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## 📁 Project Structure

```
ProgressTracking/
├── server.js          # Main Express server
├── db.js             # Database operations
├── parser.js         # File parsing utilities
├── package.json      # Dependencies and scripts
├── README.md         # This file
├── uploads/          # Uploaded files directory
├── files.db          # SQLite database
└── node_modules/     # Dependencies
```

## 🗄️ Database Schema

### Files Table
```sql
CREATE TABLE files (
    id TEXT PRIMARY KEY,
    filename TEXT NOT NULL,
    filepath TEXT NOT NULL,
    filesize INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'uploading',
    progress INTEGER DEFAULT 0,
    created_at TEXT NOT NULL
);
```

### Parsed Content Table
```sql
CREATE TABLE parsed_content (
    file_id TEXT PRIMARY KEY,
    content TEXT NOT NULL,
    parsed_at TEXT NOT NULL,
    FOREIGN KEY (file_id) REFERENCES files (id) ON DELETE CASCADE
);
```

## 🔧 Configuration

### Environment Variables
- `PORT`: Server port (default: 3000)
- `MAX_FILE_SIZE`: Maximum file size in bytes (default: 100MB)

### File Size Limits
- Maximum file size: 100MB
- Supported formats: CSV, Excel (planned), PDF (planned)

## 🧪 Testing

### Sample CSV File
Create a file named `examples/sample.csv` with the following content:
```csv
name,age,city
John,25,New York
Jane,30,Los Angeles
Bob,35,Chicago
```

### Test Commands (Windows PowerShell friendly)
```powershell
# Upload a file
curl -X POST http://localhost:3000/files -F "file=@examples\sample.csv"

# Check progress (replace UUID with actual file ID)
curl http://localhost:3000/files/UUID/progress

# Get parsed content
curl http://localhost:3000/files/UUID

# List all files
curl http://localhost:3000/files

# Delete a file
curl -X DELETE http://localhost:3000/files/UUID
```

## 🚀 Development

### Running in Development Mode
```powershell
npm run dev
```

### Running in Production
```powershell
npm start
```

### Database Reset
To reset the database, delete the `files.db` file and restart the server.

## 📝 Notes

- Files are stored in the `uploads/` directory with UUID-based names
- Progress tracking is maintained in memory for real-time updates
- CSV parsing uses streaming for efficient memory usage
- Large files are processed asynchronously to prevent blocking

## 🔮 Future Enhancements

- [ ] WebSocket support for real-time progress updates
- [ ] Excel file parsing support
- [ ] PDF file parsing support
- [ ] Authentication with JWT
- [ ] Unit tests
- [ ] Docker containerization
- [ ] Rate limiting
- [ ] File compression

## 🧭 Project Architecture and Flow

1. Client issues `POST /files` with a multipart file
2. Server stores file to `uploads/UUID.ext`, inserts metadata into DB with status `uploading`
3. Server simulates upload progress then flips to `processing` and parses CSV in background
4. Parsed rows are saved to `parsed_content` table and file status moves to `ready`
5. Clients can poll `GET /files/{id}/progress` until `ready`, then call `GET /files/{id}` to fetch parsed JSON

### Project Structure
```
ProgressTracking/
├── server.js               # Express server: routes and progress handling
├── db.js                   # SQLite DB (better-sqlite3) schema & queries
├── parser.js               # CSV stream parser (csv-parse)
├── files.db                # SQLite database file (auto-created)
├── uploads/                # Stored uploaded files (auto-created)
├── examples/               # Example CSVs for testing
│   ├── sample.csv
│   └── test2.csv
├── scripts/                # Local testing scripts
│   ├── simple-test.js
│   └── test-api.js
├── postman_collection.json # Postman collection for API
├── MANUAL-TESTING.md       # Manual testing guide
├── README.md               # This file
├── package.json
└── node_modules/
```

## 🧪 Quick Windows Commands

PowerShell doesn't support `&&` in some environments. Run these one-by-one:

1. Change directory:
```powershell
cd C:\Users\ASUS\OneDrive\Desktop\ProgressTracking
```

2. Start the server:
```powershell
node server.js
```

3. In a new PowerShell window, test endpoints (adjust port if logs show 3001):
```powershell
curl http://localhost:3000/health
curl -X POST http://localhost:3000/files -F "file=@examples\test2.csv"

4. Optional local tests:
```powershell
npm run test:parser
npm run test:api
```
```

## 📄 License

This project is licensed under the ISC License.
