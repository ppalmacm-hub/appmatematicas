// Generador automático de operaciones matemáticas alineadas para niños de 8 años.
window.MathGenerator = {
    
    // Genera una suma aleatoria según los dígitos y si permite llevadas
    generateSum: function(digits, allowCarry) {
        let num1, num2, ans;
        
        if (!allowCarry) {
            // Generar dígito por dígito asegurando que la suma de cada columna sea <= 9
            let d1_str = "";
            let d2_str = "";
            
            for (let i = 0; i < digits; i++) {
                let maxVal = 9;
                let u1 = Math.floor(Math.random() * 8) + (i === 0 ? 1 : 0); // Evitar cero al inicio
                let u2 = Math.floor(Math.random() * (10 - u1)); // Suma <= 9
                
                d1_str = u1.toString() + d1_str;
                d2_str = (u2 === 0 && i === digits - 1 ? "" : u2.toString()) + d2_str;
            }
            
            num1 = parseInt(d1_str);
            num2 = parseInt(d2_str) || 0;
            ans = num1 + num2;
        } else {
            // Llevadas permitidas: Suma tradicional aleatoria
            const min = Math.pow(10, digits - 1);
            const max = Math.pow(10, digits) - 1;
            
            num1 = Math.floor(Math.random() * (max - min + 1)) + min;
            num2 = Math.floor(Math.random() * (max - min + 1)) + min;
            
            // Para sumas de 3 dígitos, a veces dejamos el segundo número con 2 dígitos
            if (digits === 3 && Math.random() > 0.5) {
                num2 = Math.floor(Math.random() * (99 - 10 + 1)) + 10;
            }
            
            ans = num1 + num2;
        }
        
        return { num1, num2, answer: ans, sign: "+" };
    },

    // Genera una resta aleatoria (asegura resultado positivo y control de préstamos)
    generateSubtraction: function(digits, allowBorrow) {
        let num1, num2, ans;
        
        if (!allowBorrow) {
            // Generar dígito por dígito asegurando que minuendo >= sustraendo en cada columna
            let d1_str = "";
            let d2_str = "";
            
            for (let i = 0; i < digits; i++) {
                let u1 = Math.floor(Math.random() * 9) + (i === digits - 1 ? 1 : 0); // Evitar cero al inicio en el dígito de la izquierda
                let u2 = Math.floor(Math.random() * (u1 + 1)); // u2 <= u1 para no pedir prestado
                
                d1_str = u1.toString() + d1_str;
                d2_str = (u2 === 0 && i === digits - 1 ? "" : u2.toString()) + d2_str;
            }
            
            num1 = parseInt(d1_str);
            num2 = parseInt(d2_str) || 0;
            
            // Asegurar que no reste por 0 en el sustraendo de ser posible
            if (num2 === 0) {
                num2 = Math.floor(Math.random() * (num1 - 1)) + 1;
            }
            
            ans = num1 - num2;
        } else {
            // Permite pedir prestado
            const min = Math.pow(10, digits - 1);
            const max = Math.pow(10, digits) - 1;
            
            num1 = Math.floor(Math.random() * (max - min + 1)) + min;
            // Sustraendo debe ser menor o igual que minuendo para evitar negativos
            num2 = Math.floor(Math.random() * (num1 - min + 1)) + min;
            
            // Si el sustraendo da igual al minuendo, restarle un poco
            if (num1 === num2) {
                num2 = Math.max(min, num2 - 10);
            }
            
            ans = num1 - num2;
        }
        
        return { num1, num2, answer: ans, sign: "-" };
    },

    // Genera multiplicaciones verticales grandes (ej. 42 x 3)
    generateLargeMultiplication: function(digitsLeft, multiplierMax) {
        const minLeft = Math.pow(10, digitsLeft - 1);
        const maxLeft = Math.pow(10, digitsLeft) - 1;
        
        const num1 = Math.floor(Math.random() * (maxLeft - minLeft + 1)) + minLeft;
        
        // Multiplicador adecuado para niños de 8 años: 2, 3, 4 o 5 (máximo multiplierMax)
        const multLimit = multiplierMax || 5;
        const num2 = Math.floor(Math.random() * (multLimit - 2 + 1)) + 2; // entre 2 y multLimit
        
        const ans = num1 * num2;
        
        return { num1, num2, answer: ans, sign: "×" };
    },

    // Genera tablas de multiplicar individuales en línea
    generateInlineMultiplication: function(allowedTables) {
        // allowedTables es un array de números permitidos, ej. [2, 3, 5]
        if (!allowedTables || allowedTables.length === 0) {
            allowedTables = [2, 3, 4, 5];
        }
        
        const num1 = allowedTables[Math.floor(Math.random() * allowedTables.length)];
        const num2 = Math.floor(Math.random() * 9) + 2; // multiplicador entre 2 y 10
        
        return {
            num1: num1,
            num2: num2,
            answer: num1 * num2
        };
    },

    // Genera el desafío matemático final
    generateChallenge: function(difficulty) {
        // Dificultad para niño/a de 8 años (3er grado)
        let num1 = Math.floor(Math.random() * 4) + 2; // 2 a 5
        let num2 = Math.floor(Math.random() * 8) + 2; // 2 a 9
        let product = num1 * num2;
        
        let num3 = Math.floor(Math.random() * 20) + 10; // 10 a 30
        let num4 = Math.floor(Math.random() * (product + num3 - 5)) + 2; // Asegura que el resultado final sea positivo
        
        let equation = `(${num1} × ${num2}) + ${num3} - ${num4}`;
        let answer = (num1 * num2) + num3 - num4;
        
        return {
            equation: equation,
            answer: answer
        };
    }
};
