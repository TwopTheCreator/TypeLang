// Function examples in TypeLang

// Simple function
function greet(name) {
    return "Hello, " + name + "!";
}

// Function with multiple parameters
function add(a, b) {
    return a + b;
}

// Function with conditional logic
function max(a, b) {
    if (a > b) {
        return a;
    } else {
        return b;
    }
}

// Recursive function
function factorial(n) {
    if (n <= 1) {
        return 1;
    } else {
        return n * factorial(n - 1);
    }
}

// Test the functions
print(greet("World"));
print("5 + 3 =", add(5, 3));
print("Max of 10 and 7:", max(10, 7));
print("Factorial of 5:", factorial(5));