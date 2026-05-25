const fs = require('fs');
const path = require('path');

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) {
            results = results.concat(walk(file));
        } else {
            results.push(file);
        }
    });
    return results;
}

const files = walk('src').filter(f => f.endsWith('.tsx') || f.endsWith('.ts'));
let count = 0;
files.forEach(f => {
    let content = fs.readFileSync(f, 'utf8');
    if (content.includes('https://grainy-gradients.vercel.app/noise.svg')) {
        content = content.replace(/https:\/\/grainy-gradients\.vercel\.app\/noise\.svg/g, '/noise.svg');
        fs.writeFileSync(f, content);
        count++;
    }
});

console.log(`Updated ${count} files with new noise.svg path.`);
