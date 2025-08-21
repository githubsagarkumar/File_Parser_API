const { parseCSV } = require('./parser');

console.log('🎯 Testing Parser with test2.csv\n');

// Test the parser with test2.csv filepath
parseCSV('test2.csv')
    .then(data => {
        console.log('✅ Successfully parsed test2.csv!');
        console.log(`📊 Found ${data.length} products:`);
        
        data.forEach((product, index) => {
            console.log(`${index + 1}. ${product.name} - $${product.price} (${product.category})`);
        });
        
        console.log('\n📋 Full parsed data:');
        console.log(JSON.stringify(data, null, 2));
    })
    .catch(error => {
        console.error('❌ Error parsing file:', error.message);
    });
