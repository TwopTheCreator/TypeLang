// Builtin functions demonstration in TypeLang

print("=== TypeLang Builtin Functions Demo ===");

// Type checking
let num = 42;
let str = "Hello";
let bool = true;

print("typeof(42):", typeof(num));
print("typeof('Hello'):", typeof(str));
print("typeof(true):", typeof(bool));

// String operations
print("\n=== String Operations ===");
print("length('Hello World'):", length("Hello World"));
print("toString(123):", toString(123));

// Math functions
print("\n=== Math Functions ===");
print("abs(-5):", abs(-5));
print("sqrt(16):", sqrt(16));
print("pow(2, 3):", pow(2, 3));

// Random numbers
print("\n=== Random Numbers ===");
print("random():", random());
print("random(10):", random(10));
print("random(5, 15):", random(5, 15));

// Time
print("\n=== Time ===");
let startTime = time();
print("Current timestamp:", startTime);

// Sleep demo (uncomment to test)
// print("Sleeping for 1 second...");
// sleep(1000);
// print("Done sleeping!");

// Number conversion
print("\n=== Number Conversion ===");
print("toNumber('123'):", toNumber("123"));
print("toNumber('abc'):", toNumber("abc"));
print("toNumber(true):", toNumber(true));
print("toNumber(false):", toNumber(false));