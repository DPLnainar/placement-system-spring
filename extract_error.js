const fs = require('fs');
const path = require('path');
try {
    const filePath = path.join('c:', 'Users', 'ganes', 'OneDrive', 'Desktop', 'Placement spring', 'backend', 'debug_out.txt');
    const content = fs.readFileSync(filePath, 'utf16le');
    const match = content.match(/--- UPDATE USER START ---[\s\S]*?Body: (\{[\s\S]*?\})[\s\S]*?--- UPDATE USER END ---/);
    if (match) {
        const body = JSON.parse(match[1]);
        console.log('Error Message:', body.message);
        console.log('Path:', body.path);
    } else {
        console.log('No match found for Update User body');
        // Print just the raw body part
        const lines = content.split('\n');
        const bodyLine = lines.find(l => l.startsWith('Body: {'));
        if (bodyLine) console.log('Found body line:', bodyLine);
        else console.log('First 500 chars of content:', content.substring(0, 500));
    }
} catch (err) {
    console.error('Error:', err.message);
}
