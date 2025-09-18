// Conditional examples in TypeLang

function checkNumber(num) {
    if (num > 0) {
        print(num + " is positive");
    } else if (num < 0) {
        print(num + " is negative");
    } else {
        print(num + " is zero");
    }
}

function isEven(num) {
    if (num % 2 == 0) {
        return true;
    } else {
        return false;
    }
}

// Test conditionals
checkNumber(5);
checkNumber(-3);
checkNumber(0);

let num = 8;
if (isEven(num)) {
    print(num + " is even");
} else {
    print(num + " is odd");
}

// Boolean logic
let a = true;
let b = false;

if (a && b) {
    print("Both a and b are true");
} else if (a || b) {
    print("At least one of a or b is true");
} else {
    print("Both a and b are false");
}