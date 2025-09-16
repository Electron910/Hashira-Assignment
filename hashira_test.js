const fs = require('fs');

// Function to convert a number from any base to decimal
function baseToDecimal(value, base) {
    return parseInt(value, parseInt(base));
}

// Function to perform Lagrange interpolation and find the constant term
function lagrangeInterpolation(points) {
    // Find y value at x=0 (the constant term)
    let result = 0;
    const n = points.length;
    
    for (let i = 0; i < n; i++) {
        let term = points[i].y;
        
        for (let j = 0; j < n; j++) {
            if (i !== j) {
                term *= (0 - points[j].x) / (points[i].x - points[j].x);
            }
        }
        
        result += term;
    }
    
    return Math.round(result);
}

// Main function to solve the problem
function solvePolynomial(jsonData) {
    const data = typeof jsonData === 'string' ? JSON.parse(jsonData) : jsonData;
    const n = data.keys.n;
    const k = data.keys.k;
    
    // Extract and convert all points
    const points = [];
    
    for (let key in data) {
        if (key !== 'keys') {
            const x = parseInt(key);
            const base = parseInt(data[key].base);
            const value = data[key].value;
            const y = baseToDecimal(value, base);
            
            points.push({ x, y });
        }
    }
    
    // Sort points by x value
    points.sort((a, b) => a.x - b.x);
    
    // Use only the first k points (minimum required)
    const selectedPoints = points.slice(0, k);
    
    console.log("Points used for interpolation:");
    selectedPoints.forEach(p => console.log(`  x=${p.x}, y=${p.y}`));
    
    // Find the secret (constant term)
    const secret = lagrangeInterpolation(selectedPoints);
    
    return secret;
}

// Read from JSON file
try {
    // Change the filename as needed
    const jsonString = fs.readFileSync('testcase1.json', 'utf8');
    console.log("=== Processing Test Case from File ===");
    const result = solvePolynomial(jsonString);
    console.log(`Secret (constant term): ${result}`);
    
    // If you want to process multiple files:
    console.log("\n=== Processing Second Test Case ===");
    const jsonString2 = fs.readFileSync('testcase2.json', 'utf8');
    const result2 = solvePolynomial(jsonString2);
    console.log(`Secret (constant term): ${result2}`);
    
} catch (error) {
    console.error('Error reading file:', error.message);
}