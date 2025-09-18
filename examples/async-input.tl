// Async input example in TypeLang
print("Welcome to the TypeLang async input demo!");

// Get user's name
let name = input("What's your name? ");
print("Hello, " + name + "!");

// Get user's age
let ageStr = input("How old are you? ");
let age = toNumber(ageStr);

if (age >= 18) {
    print("You are an adult!");
} else {
    print("You are a minor!");
}

// Math quiz
print("\nLet's do some math!");
let num1 = random(1, 10);
let num2 = random(1, 10);
let answer = input("What is " + num1 + " + " + num2 + "? ");
let userAnswer = toNumber(answer);

if (userAnswer == (num1 + num2)) {
    print("Correct! Great job!");
} else {
    print("Sorry, the correct answer is " + (num1 + num2));
}

print("Thanks for playing!");