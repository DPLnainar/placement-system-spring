const fs = require('fs');
try {
    const content = fs.readFileSync('c:\\Users\\ganes\\OneDrive\\Desktop\\Placement spring\\backend\\server_log.txt', 'utf16le');
    const lines = content.split('\n');
    console.log(lines.slice(-100).join('\n'));
} catch (err) {
    console.error('Error reading log file:', err.message);
}
