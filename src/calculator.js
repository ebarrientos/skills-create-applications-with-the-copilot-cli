#!/usr/bin/env node

// Operações suportadas: addition (+), subtraction (-), multiplication (*) e division (/),
// modulo (%) e power (**); square root (sqrt) recebe um valor.
const usage =
  "Uso: node src/calculator.js <número> <+, -, *, /, %, **> <número> ou node src/calculator.js <número> sqrt";

function assertFiniteNumbers(...values) {
  if (values.some((value) => !Number.isFinite(value))) {
    throw new Error("Os operandos devem ser números válidos.");
  }
}

function modulo(a, b) {
  assertFiniteNumbers(a, b);
  if (b === 0) {
    throw new Error("Não é possível calcular módulo por zero.");
  }

  return a % b;
}

function power(base, exponent) {
  assertFiniteNumbers(base, exponent);
  return base ** exponent;
}

function squareRoot(n) {
  assertFiniteNumbers(n);
  if (n < 0) {
    throw new Error("Não é possível calcular a raiz quadrada de um número negativo.");
  }

  return Math.sqrt(n);
}

const operations = {
  "+": (left, right) => left + right,
  "-": (left, right) => left - right,
  "*": (left, right) => left * right,
  "/": (left, right) => {
    if (right === 0) {
      throw new Error("Não é possível dividir por zero.");
    }

    return left / right;
  },
  "%": modulo,
  "**": power,
};

function calculate(left, operator, right) {
  if (!Object.hasOwn(operations, operator)) {
    throw new Error(`Operação inválida: ${operator}`);
  }

  const operation = operations[operator];
  assertFiniteNumbers(left, right);
  return operation(left, right);
}

function parseOperand(input) {
  const value = Number(input);
  if (input.trim() === "" || !Number.isFinite(value)) {
    throw new Error("Os operandos devem ser números válidos.");
  }

  return value;
}

function main(args) {
  if (args.length < 2 || args.length > 3) {
    throw new Error(usage);
  }

  const [leftInput, operator, rightInput] = args;
  const left = parseOperand(leftInput);

  if (operator === "sqrt") {
    if (args.length !== 2) {
      throw new Error(usage);
    }

    console.log(squareRoot(left));
    return;
  }

  if (args.length !== 3) {
    throw new Error(usage);
  }

  console.log(calculate(left, operator, parseOperand(rightInput)));
}

if (require.main === module) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { calculate, modulo, power, squareRoot };
