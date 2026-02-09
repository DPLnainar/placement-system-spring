const fs = require('fs');
const path = require('path');
try {
    const filePath = path.join('c:', 'Users', 'ganes', 'OneDrive', 'Desktop', 'Placement spring', 'backend', 'debug_out.txt');
    console.log('Reading:', filePath);
    const content = fs.readFileSync(filePath, 'utf16le');
    console.log(content);
} catch (err) {
    console.error('Error:', err.message);
}
