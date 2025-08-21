const fs = require('fs');
const path = require('path');

// Test data for creating new files
const testData1 = `name,age,city,occupation
Alice Johnson,28,San Francisco,Software Engineer
Bob Smith,32,New York,Product Manager
Carol Davis,25,Los Angeles,Designer
David Wilson,35,Chicago,Data Analyst`;

const testData2 = `product_id,name,price,category
P001,Laptop,1200,Electronics
P002,Phone,800,Electronics
P003,Book,25,Education
P004,Chair,150,Furniture`;

// Create test files
function createTestFiles() {
    console.log('📝 Creating test files...');
    
    // Create first test file
    fs.writeFileSync('test1.csv', testData1);
    console.log('✅ Created test1.csv');
    
    // Create second test file
    fs.writeFileSync('test2.csv', testData2);
    console.log('✅ Created test2.csv');
    
    // Create a larger test file
    let largeData = 'id,name,email,age,city,department,salary\n';
    for (let i = 1; i <= 50; i++) {
        largeData += `${i},Employee${i},emp${i}@company.com,${20 + (i % 40)},City${i % 10},Dept${i % 5},${50000 + (i * 1000)}\n`;
    }
    fs.writeFileSync('large_test.csv', largeData);
    console.log('✅ Created large_test.csv (50 rows)');
}

// Test API endpoints
async function testAPI() {
    const baseUrl = 'http://localhost:3001';
    
    console.log('\n🚀 Testing API endpoints...\n');
    
    try {
        // 1. Health check
        console.log('1️⃣ Testing health check...');
        const healthResponse = await fetch(`${baseUrl}/health`);
        const healthData = await healthResponse.json();
        console.log('✅ Health check:', healthData);
        
        // 2. Upload first file
        console.log('\n2️⃣ Uploading test1.csv...');
        const formData1 = new FormData();
        formData1.append('file', fs.createReadStream('test1.csv'));
        
        const uploadResponse1 = await fetch(`${baseUrl}/files`, {
            method: 'POST',
            body: formData1
        });
        const uploadData1 = await uploadResponse1.json();
        console.log('✅ Upload response:', uploadData1);
        
        const fileId1 = uploadData1.file_id;
        
        // 3. Upload second file
        console.log('\n3️⃣ Uploading test2.csv...');
        const formData2 = new FormData();
        formData2.append('file', fs.createReadStream('test2.csv'));
        
        const uploadResponse2 = await fetch(`${baseUrl}/files`, {
            method: 'POST',
            body: formData2
        });
        const uploadData2 = await uploadResponse2.json();
        console.log('✅ Upload response:', uploadData2);
        
        const fileId2 = uploadData2.file_id;
        
        // 4. List all files
        console.log('\n4️⃣ Listing all files...');
        const listResponse = await fetch(`${baseUrl}/files`);
        const listData = await listResponse.json();
        console.log('✅ Files list:', JSON.stringify(listData, null, 2));
        
        // 5. Check progress for both files
        console.log('\n5️⃣ Checking progress...');
        const progress1Response = await fetch(`${baseUrl}/files/${fileId1}/progress`);
        const progress1Data = await progress1Response.json();
        console.log('✅ Progress for file1:', progress1Data);
        
        const progress2Response = await fetch(`${baseUrl}/files/${fileId2}/progress`);
        const progress2Data = await progress2Response.json();
        console.log('✅ Progress for file2:', progress2Data);
        
        // 6. Wait a bit and check content
        console.log('\n6️⃣ Waiting for processing...');
        await new Promise(resolve => setTimeout(resolve, 5000));
        
        // 7. Get parsed content
        console.log('\n7️⃣ Getting parsed content...');
        const content1Response = await fetch(`${baseUrl}/files/${fileId1}`);
        const content1Data = await content1Response.json();
        console.log('✅ Content for file1:', JSON.stringify(content1Data, null, 2));
        
        const content2Response = await fetch(`${baseUrl}/files/${fileId2}`);
        const content2Data = await content2Response.json();
        console.log('✅ Content for file2:', JSON.stringify(content2Data, null, 2));
        
        // 8. Delete one file
        console.log('\n8️⃣ Deleting file1...');
        const deleteResponse = await fetch(`${baseUrl}/files/${fileId1}`, {
            method: 'DELETE'
        });
        const deleteData = await deleteResponse.json();
        console.log('✅ Delete response:', deleteData);
        
        // 9. List files again to confirm deletion
        console.log('\n9️⃣ Listing files after deletion...');
        const finalListResponse = await fetch(`${baseUrl}/files`);
        const finalListData = await finalListResponse.json();
        console.log('✅ Final files list:', JSON.stringify(finalListData, null, 2));
        
    } catch (error) {
        console.error('❌ Error testing API:', error.message);
    }
}

// Main execution
async function main() {
    console.log('🎯 File Parser API Test Script\n');
    
    // Create test files
    createTestFiles();
    
    // Test API
    await testAPI();
    
    console.log('\n✨ Test completed!');
}

// Run the test
main().catch(console.error);
