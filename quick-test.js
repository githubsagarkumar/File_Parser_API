const fs = require('fs');
const { parseCSV } = require('./parser');

// Test the parser with test2.csv
async function testParser() {
    console.log(' Testing CSV Parser with test2.csv\n');
    
    try {
        // Check if test2.csv exists
        if (!fs.existsSync('test2.csv')) {
            console.log(' test2.csv not found. Creating it...');
            
            // Create test2.csv
            const testData = `product_id,name,price,category,stock
P001,Laptop,1200,Electronics,50
P002,Phone,800,Electronics,100
P003,Book,25,Education,200
P004,Chair,150,Furniture,30
P005,Table,300,Furniture,25`;
            
            fs.writeFileSync('test2.csv', testData);
            console.log(' Created test2.csv');
        }
        
        // Parse the CSV file
        console.log(' Parsing test2.csv...');
        const parsedData = await parseCSV('test2.csv');
        
        console.log('\n Parsed Data:');
        console.log(JSON.stringify(parsedData, null, 2));
        
        console.log(`\n Summary: ${parsedData.length} products parsed`);
        
        // Show some statistics
        const categories = [...new Set(parsedData.map(item => item.category))];
        console.log(` Categories: ${categories.join(', ')}`);
        
        const totalValue = parsedData.reduce((sum, item) => sum + parseInt(item.price), 0);
        console.log(` Total Value: $${totalValue}`);
        
    } catch (error) {
        console.error(' Error:', error.message);
    }
}

// Run the test
testParser();
