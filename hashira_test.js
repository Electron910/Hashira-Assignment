/**
 * =======================================================================
 * HASHIRA PLACEMENTS ASSIGNMENT - POLYNOMIAL INTERPOLATION
 * =======================================================================
 *
 * This script solves for the coefficients of a polynomial given a set of points.
 * It uses Lagrange Interpolation with BigInt arithmetic to handle
 * arbitrarily large numbers and different bases.
 *
 * Language: JavaScript (ECMAScript 2020+ for BigInt)
 */

/**
 * -----------------------------------------------------------------------
 * Helper Function: Base Conversion
 * -----------------------------------------------------------------------
 * Converts a string representation of a number in a given base to a BigInt.
 * This handles bases 2-36 (for 0-9, a-z).
 *
 * @param {string} valueStr - The number string (e.g., "aed7015a346d635").
 * @param {number} base - The base (e.g., 15).
 * @returns {BigInt} The decimal (base 10) representation as a BigInt.
 */
function customParseBigInt(valueStr, base) {
    let result = 0n; // 'n' denotes a BigInt
    const bigBase = BigInt(base);

    for (let i = 0; i < valueStr.length; i++) {
        const char = valueStr[i].toLowerCase();
        // parseInt handles '0'-'9' -> 0-9 and 'a'-'z' -> 10-35
        const digit = parseInt(char, 36);

        if (isNaN(digit) || digit >= base) {
            throw new Error(`Invalid character '${char}' for base ${base}`);
        }

        result = result * bigBase + BigInt(digit);
    }
    return result;
}

/**
 * -----------------------------------------------------------------------
 * Helper Function: Polynomial Addition
 * -----------------------------------------------------------------------
 * Adds two polynomials represented as arrays of coefficients (BigInt).
 * Index 0 = constant term (a0), Index 1 = x term (a1), etc.
 * Example: [1n, 2n] + [3n, 4n, 5n] = [4n, 6n, 5n]
 *
 * @param {BigInt[]} polyA - Coefficients of the first polynomial.
 * @param {BigInt[]} polyB - Coefficients of the second polynomial.
 * @returns {BigInt[]} The coefficients of the resulting sum polynomial.
 */
function addPoly(polyA, polyB) {
    const len = Math.max(polyA.length, polyB.length);
    const result = [];
    for (let i = 0; i < len; i++) {
        // (polyA[i] || 0n) handles cases where polynomials have different degrees
        result[i] = (polyA[i] || 0n) + (polyB[i] || 0n);
    }
    return result;
}

/**
 * -----------------------------------------------------------------------
 * Helper Function: Polynomial Multiplication
 * -----------------------------------------------------------------------
 * Multiplies two polynomials represented as arrays of coefficients (BigInt).
 * Example: [1n, 1n] * [2n, 1n] (i.e., (1+x)(2+x))
 * = [2n, 1n*1n + 1n*2n, 1n*1n] = [2n, 3n, 1n] (i.e., 2 + 3x + x^2)
 *
 * @param {BigInt[]} polyA - Coefficients of the first polynomial.
 * @param {BigInt[]} polyB - Coefficients of the second polynomial.
 * @returns {BigInt[]} The coefficients of the resulting product polynomial.
 */
function multiplyPoly(polyA, polyB) {
    const degA = polyA.length - 1;
    const degB = polyB.length - 1;
    // The result will have degree degA + degB
    const result = Array(degA + degB + 1).fill(0n);

    for (let i = 0; i <= degA; i++) {
        for (let j = 0; j <= degB; j++) {
            result[i + j] += polyA[i] * polyB[j];
        }
    }
    return result;
}

/**
 * -----------------------------------------------------------------------
 * Helper Function: Format Polynomial String
 * -----------------------------------------------------------------------
 * Creates a human-readable string representation of the polynomial.
 *
 * @param {BigInt[]} coeffs - Array of coefficients [a0, a1, a2, ...].
 * @returns {string} The formatted polynomial string, e.g., "P(x) = 1x^2 + 3".
 */
function formatPolynomial(coeffs) {
    if (coeffs.length === 0 || coeffs.every(c => c === 0n)) {
        return "P(x) = 0";
    }

    let parts = [];
    // Iterate from the highest degree term down to the constant
    for (let i = coeffs.length - 1; i >= 0; i--) {
        const c = coeffs[i];
        if (c === 0n) continue; // Skip zero terms

        let term = "";
        const absC = c > 0n ? c : -c;

        // 1. Sign
        if (c > 0n) {
            if (parts.length > 0) term += " + "; // Add " + " if not the first term
        } else {
            term += " - "; // Add " - "
        }

        // 2. Coefficient
        // Show coefficient if it's not 1 (or -1), OR if it's the constant term (i=0)
        if (absC !== 1n || i === 0) {
            term += absC.toString();
        }

        // 3. Variable (x)
        if (i > 0) { // If not the constant term
            term += "x";
            if (i > 1) { // Add exponent if > 1
                term += "^" + i;
            }
        }
        parts.push(term);
    }
    return "P(x) = " + parts.join("");
}

/**
 * =======================================================================
 * MAIN SOLVER FUNCTION
 * =======================================================================
 *
 * @param {object | string} jsonInput - The input test case as a JSON object or string.
 */
function solvePolynomial(jsonInput) {
    console.log("=================================================");
    console.log("Parsing Test Case...");

    // 1. Parse Input
    const data = (typeof jsonInput === 'string') ? JSON.parse(jsonInput) : jsonInput;

    // 2. Extract k (number of points needed)
    const { n, k } = data.keys;
    const degree = k - 1;
    console.log(`n = ${n} (Total points), k = ${k} (Points to use)`);
    console.log(`Solving for polynomial of degree m = k - 1 = ${degree}`);

    if (k <= 0) {
        console.log("Result: P(x) = 0");
        return;
    }

    // 3. Extract Points and Convert Bases
    const points = [];
    for (const key in data) {
        if (key === "keys") continue;

        try {
            const x = BigInt(key);
            const { base, value } = data[key];
            const y = customParseBigInt(value, parseInt(base));
            points.push({ x, y });
        } catch (e) {
            console.error(`Error processing key "${key}": ${e.message}`);
            return; // Stop execution on error
        }
    }

    // Sort points by x-coordinate to ensure we pick the "first" k
    points.sort((a, b) => (a.x < b.x ? -1 : 1));

    // 4. Select k Points
    const selectedPoints = points.slice(0, k);
    if (selectedPoints.length < k) {
        throw new Error(`Not enough valid points. Need ${k}, found ${selectedPoints.length}`);
    }

    console.log(`\nUsing ${k} points (x, y) [after base conversion]:`);
    selectedPoints.forEach(p => console.log(`  (x: ${p.x}, y: ${p.y})`));

    // 5. Solve using Lagrange Interpolation
    // P(x) = sum( term_j(x) )
    // term_j(x) = y_j * L_j(x)
    // L_j(x) = prod_{i != j} (x - x_i) / (x_j - x_i)

    let totalPolynomial = [0n]; // Start with P(x) = 0

    for (let j = 0; j < k; j++) {
        const { x: xj, y: yj } = selectedPoints[j];

        // Start numerator polynomial: L_j_num(x) = 1
        let numeratorPoly = [1n];
        // Start denominator: L_j_den = 1
        let denominator = 1n;

        for (let i = 0; i < k; i++) {
            if (i === j) continue; // Skip i = j
            const { x: xi } = selectedPoints[i];

            // Numerator: Multiply by (x - xi)
            // (x - xi) is represented as coefficients [-xi, 1n]
            numeratorPoly = multiplyPoly(numeratorPoly, [-xi, 1n]);

            // Denominator: Multiply by (xj - xi)
            denominator *= (xj - xi);
        }

        // Now, term_j(x) = y_j * (numeratorPoly / denominator)
        // We apply (yj / denominator) to each coefficient of the numerator.
        // The problem guarantees this division will be exact (no remainder).
        
        const termPolynomial = [];
        for (const coeff of numeratorPoly) {
            const termCoeff = coeff * yj;
            
            // This division must be exact.
            if (termCoeff % denominator !== 0n) {
                console.warn(`Warning: Non-integer coefficient detected. This may be an error.
                  Term: ${termCoeff}, Denominator: ${denominator}`);
            }
            termPolynomial.push(termCoeff / denominator);
        }

        // Add this term's polynomial to the total polynomial
        totalPolynomial = addPoly(totalPolynomial, termPolynomial);
    }

    // 6. Format and Print Output
    const polynomialString = formatPolynomial(totalPolynomial);
    console.log("\n-------------------------------------------------");
    console.log("Final Result:");
    console.log(polynomialString);
    console.log("Coefficients [a0, a1, ...]:");
    console.log(totalPolynomial.map(c => c.toString()));
    console.log("=================================================\n");
}


// =======================================================================
//                           RUN TEST CASES
// =======================================================================

// --- Test Case 1 ---
const testCase1 = {
    "keys": {
        "n": 4,
        "k": 3
    },
    "1": {
        "base": "10",
        "value": "4"
    },
    "2": {
        "base": "2",
        "value": "111"
    },
    "3": {
        "base": "10",
        "value": "12"
    },
    "6": {
        "base": "4",
        "value": "213"
    }
};

solvePolynomial(testCase1);
// Manual Check:
// k=3, so degree m=2. P(x) = ax^2 + bx + c
// Points:
// (1, 4)  -> (base 10 "4")
// (2, 7)  -> (base 2 "111" = 4+2+1)
// (3, 12) -> (base 10 "12")
// (6, 39) -> (base 4 "213" = 2*16 + 1*4 + 3 = 32+4+3)
// Using (1,4), (2,7), (3,12):
// a+b+c = 4
// 4a+2b+c = 7
// 9a+3b+c = 12
// (2)-(1): 3a+b = 3
// (3)-(2): 5a+b = 5
// (5)-(4): 2a = 2 -> a = 1
// -> 3(1)+b = 3 -> b = 0
// -> 1(1)+0+c = 4 -> c = 3
// P(x) = 1x^2 + 0x + 3 = x^2 + 3.
// Check with 4th point: P(6) = 6^2 + 3 = 36 + 3 = 39. It matches.
// Expected Output: P(x) = 1x^2 + 3


// --- Test Case 2 ---
const testCase2 = {
    "keys": {
        "n": 10,
        "k": 7
    },
    "1": {
        "base": "6",
        "value": "13444211440455345511"
    },
    "2": {
        "base": "15",
        "value": "aed7015a346d635"
    },
    "3": {
        "base": "15",
        "value": "6aeeb69631c227c"
    },
    "4": {
        "base": "16",
        "value": "e1b5e05623d881f"
    },
    "5": {
        "base": "8",
        "value": "316034514573652620673"
    },
    "6": {
        "base": "3",
        "value": "2122212201122002221120200210011020220200"
    },
    "7": {
        "base": "3",
        "value": "20120221122211000100210021102001201112121"
    },
    "8": {
        "base": "6",
        "value": "20220554335330240002224253"
    },
    "9": {
        "base": "12",
        "value": "45153788322a1255483"
    },
    "10": {
        "base": "7",
        "value": "1101613130313526312514143"
    }
};

solvePolynomial(testCase2);
// This will produce a 6th-degree polynomial with very large coefficients.
// The BigInt implementation is designed to handle this.