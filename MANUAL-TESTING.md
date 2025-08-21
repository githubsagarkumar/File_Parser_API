# 🎯 Manual Testing Guide - Create and Read Files

## 🔧 **STEP 1: RESOLVE CONNECTION ERROR**

The error occurs because the server is not running. Follow these steps:

### **1.1 Start the Server**
```bash
cd C:\Users\ASUS\OneDrive\Desktop\ProgressTracking
npm run dev
```

**Expected Output:**
```
🚀 File Parser API server running on port 3000
📁 Uploads directory: C:\Users\ASUS\OneDrive\Desktop\ProgressTracking\uploads
🔗 Health check: http://localhost:3000/health
✅ Database initialized successfully
```

### **1.2 Test Server is Running**
```bash
curl http://localhost:3000/health
```

**Expected Response:**
```json
{"status":"OK","timestamp":"2024-01-01T00:00:00.000Z"}
```

---

## 📝 **STEP 2: CREATE NEW FILES**

### **2.1 Create Test Files Manually**

**Option A: Using PowerShell to create CSV files**
```powershell
# Create test1.csv
@"
name,age,city,occupation
Alice Johnson,28,San Francisco,Software Engineer
Bob Smith,32,New York,Product Manager
Carol Davis,25,Los Angeles,Designer
David Wilson,35,Chicago,Data Analyst
"@ | Out-File -FilePath "test1.csv" -Encoding UTF8

# Create test2.csv
@"
product_id,name,price,category
P001,Laptop,1200,Electronics
P002,Phone,800,Electronics
P003,Book,25,Education
P004,Chair,150,Furniture
"@ | Out-File -FilePath "test2.csv" -Encoding UTF8
```

**Option B: Using Notepad**
1. Open Notepad
2. Copy and paste the CSV content
3. Save as `test1.csv` and `test2.csv` in the project folder

### **2.2 Upload Files to API**

**Upload test1.csv:**
```bash
curl -X POST http://localhost:3000/files -F "file=@test1.csv"
```

**Upload test2.csv:**
```bash
curl -X POST http://localhost:3000/files -F "file=@test2.csv"
```

**Expected Response:**
```json
{
  "message": "File uploaded successfully",
  "file_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "filename": "test1.csv"
}
```

**⚠️ IMPORTANT:** Save the `file_id` from each response!

---

## 📖 **STEP 3: READ FILES**

### **3.1 List All Uploaded Files**
```bash
curl http://localhost:3000/files
```

**Expected Response:**
```json
[
  {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "filename": "test1.csv",
    "filepath": "C:\\Users\\ASUS\\OneDrive\\Desktop\\ProgressTracking\\uploads\\a1b2c3d4-e5f6-7890-abcd-ef1234567890.csv",
    "filesize": 245,
    "status": "ready",
    "progress": 100,
    "created_at": "2024-01-01T00:00:00.000Z"
  }
]
```

### **3.2 Check Upload Progress**
```bash
curl http://localhost:3000/files/YOUR_FILE_ID_HERE/progress
```

**Replace `YOUR_FILE_ID_HERE` with the actual file ID**

**Expected Response:**
```json
{
  "file_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "status": "ready",
  "progress": 100
}
```

### **3.3 Read Parsed File Content**
```bash
curl http://localhost:3000/files/YOUR_FILE_ID_HERE
```

**Expected Response:**
```json
{
  "file_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "filename": "test1.csv",
  "status": "ready",
  "parsed_content": [
    {
      "name": "Alice Johnson",
      "age": "28",
      "city": "San Francisco",
      "occupation": "Software Engineer"
    },
    {
      "name": "Bob Smith",
      "age": "32",
      "city": "New York",
      "occupation": "Product Manager"
    }
  ]
}
```

---

## 🗑️ **STEP 4: DELETE FILES**

### **4.1 Delete a File**
```bash
curl -X DELETE http://localhost:3000/files/YOUR_FILE_ID_HERE
```

**Expected Response:**
```json
{
  "message": "File deleted successfully"
}
```

### **4.2 Verify Deletion**
```bash
curl http://localhost:3000/files
```

---

## 🎯 **COMPLETE WORKFLOW EXAMPLE**

Here's a complete sequence to test everything:

```bash
# 1. Start server (in one terminal)
npm run dev

# 2. Create test file (in another terminal)
echo "name,age,city" > mytest.csv
echo "John,25,NYC" >> mytest.csv
echo "Jane,30,LA" >> mytest.csv

# 3. Upload file
curl -X POST http://localhost:3000/files -F "file=@mytest.csv"

# 4. Copy the file_id from response and use it below
# Let's say the file_id is: abc123-def456-ghi789

# 5. List all files
curl http://localhost:3000/files

# 6. Check progress
curl http://localhost:3000/files/abc123-def456-ghi789/progress

# 7. Wait a few seconds, then get content
curl http://localhost:3000/files/abc123-def456-ghi789

# 8. Delete the file
curl -X DELETE http://localhost:3000/files/abc123-def456-ghi789

# 9. Verify deletion
curl http://localhost:3000/files
```

---

## 🔧 **TROUBLESHOOTING**

### **If server won't start:**
1. Check if port 3000 is in use:
   ```bash
   netstat -ano | findstr :3000
   ```
2. Kill the process or change port in `server.js`

### **If upload fails:**
1. Check file exists: `dir test1.csv`
2. Check file format is correct
3. Ensure server is running

### **If reading fails:**
1. Check file_id is correct
2. Wait for processing to complete
3. Check server logs for errors

---

## 📋 **QUICK REFERENCE COMMANDS**

| Operation | Command |
|-----------|---------|
| Start Server | `npm run dev` |
| Health Check | `curl http://localhost:3000/health` |
| Upload File | `curl -X POST http://localhost:3000/files -F "file=@filename.csv"` |
| List Files | `curl http://localhost:3000/files` |
| Check Progress | `curl http://localhost:3000/files/FILE_ID/progress` |
| Get Content | `curl http://localhost:3000/files/FILE_ID` |
| Delete File | `curl -X DELETE http://localhost:3000/files/FILE_ID` |
