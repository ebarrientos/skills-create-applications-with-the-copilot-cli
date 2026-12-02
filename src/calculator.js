#!/usr/bin/env node

// Operações suportadas: addition (+), subtraction (-), multiplication (*) e division (/).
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
};

function calculate(left, operator, right) {
  if (!Object.hasOwn(operations, operator)) {
    throw new Error(`Operação inválida: ${operator}`);
  }

  const operation = operations[operator];
  if (!Number.isFinite(left) || !Number.isFinite(right)) {
    throw new Error("Os operandos devem ser números válidos.");
  }

  return operation(left, right);
}

function main(args) {
  if (args.length !== 3) {
    throw new Error("Uso: node src/calculator.js <número> <+, -, * ou /> <número>");
  }

  const [leftInput, operator, rightInput] = args;
  const left = Number(leftInput);
  const right = Number(rightInput);

  if (
    leftInput.trim() === "" ||
    rightInput.trim() === "" ||
    !Number.isFinite(left) ||
    !Number.isFinite(right)
  ) {
    throw new Error("Os operandos devem ser números válidos.");
  }

  console.log(calculate(left, operator, right));
}

if (require.main === module) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { calculate };
