const parser = require('@babel/parser');
const fs = require('fs');

try {
    const code = fs.readFileSync('src/pages/StudentDashboard.jsx', 'utf8');
    parser.parse(code, {
        sourceType: 'module',
        plugins: ['jsx']
    });
    console.log('No syntax errors found by Babel!');
} catch (err) {
    console.error('Syntax Error FOUND:');
    console.error(err.message);
    console.error('at line ' + err.loc.line + ', column ' + err.loc.column);
}
