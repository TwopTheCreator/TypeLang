// Loop examples in TypeLang

// While loop
print("Counting from 1 to 5:");
let i = 1;
while (i <= 5) {
    print(i);
    i = i + 1;
}

// Nested loops
print("\nMultiplication table (3x3):");
let row = 1;
while (row <= 3) {
    let col = 1;
    while (col <= 3) {
        print(row + " * " + col + " = " + (row * col));
        col = col + 1;
    }
    row = row + 1;
}