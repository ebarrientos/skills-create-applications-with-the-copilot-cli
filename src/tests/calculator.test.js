const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");
const test = require("node:test");
const { calculate, modulo, power, squareRoot } = require("../calculator");

const calculatorPath = path.join(__dirname, "..", "calculator.js");

test("calcula os exemplos da imagem", () => {
  const examples = [
    [2, "+", 3, 5],
    [10, "-", 4, 6],
    [45, "*", 2, 90],
    [20, "/", 5, 4],
  ];

  for (const [left, operator, right, expected] of examples) {
    assert.equal(calculate(left, operator, right), expected);
  }
});

test("calcula operandos decimais e negativos", () => {
  assert.equal(calculate(1.5, "+", 2.25), 3.75);
  assert.equal(calculate(-8, "-", 3), -11);
  assert.equal(calculate(-3, "*", 4), -12);
  assert.equal(calculate(7.5, "/", -2.5), -3);
});

test("permite resultados zero e divisão de zero por número diferente de zero", () => {
  assert.equal(calculate(5, "-", 5), 0);
  assert.equal(calculate(0, "/", 5), 0);
});

test("rejeita divisão por zero, inclusive zero negativo", () => {
  assert.throws(() => calculate(1, "/", 0), /dividir por zero/i);
  assert.throws(() => calculate(1, "/", -0), /dividir por zero/i);
});

test("calcula módulo, potência e raiz quadrada", () => {
  assert.equal(modulo(10, 4), 2);
  assert.equal(power(2, 3), 8);
  assert.equal(power(2, -2), 0.25);
  assert.equal(squareRoot(81), 9);
  assert.equal(squareRoot(0), 0);
  assert.equal(squareRoot(2), Math.sqrt(2));

  assert.equal(calculate(10, "%", 4), 2);
  assert.equal(calculate(2, "**", 3), 8);
});

test("calcula os exemplos de operações avançadas da imagem", () => {
  assert.equal(modulo(5, 2), 1);
  assert.equal(power(2, 3), 8);
  assert.equal(squareRoot(16), 4);
});

test("rejeita módulo por zero e raiz quadrada de números negativos", () => {
  assert.throws(() => modulo(10, 0), /módulo por zero/i);
  assert.throws(() => squareRoot(-1), /número negativo/i);
});

test("as novas funções rejeitam operandos não finitos", () => {
  assert.throws(() => modulo(Infinity, 2), /operandos devem ser números válidos/i);
  assert.throws(() => power(2, NaN), /operandos devem ser números válidos/i);
  assert.throws(() => squareRoot(Infinity), /operandos devem ser números válidos/i);
});

test("rejeita operadores não suportados", () => {
  assert.throws(() => calculate(1, "^", 2), /operação inválida/i);
  assert.throws(() => calculate(1, "toString", 2), /operação inválida/i);
});

test("rejeita operandos que não sejam números finitos", () => {
  for (const value of [NaN, Infinity, -Infinity, "2"]) {
    assert.throws(
      () => calculate(value, "+", 1),
      /operandos devem ser números válidos/i,
    );
    assert.throws(
      () => calculate(1, "+", value),
      /operandos devem ser números válidos/i,
    );
  }
});

test("a CLI imprime o resultado e encerra com sucesso", () => {
  const result = spawnSync(
    process.execPath,
    [calculatorPath, "45", "*", "2"],
    { encoding: "utf8" },
  );

  assert.equal(result.status, 0);
  assert.equal(result.stdout, "90\n");
  assert.equal(result.stderr, "");
});

test("a CLI executa módulo, potência e raiz quadrada", () => {
  const examples = [
    [["5", "%", "2"], "1\n"],
    [["2", "**", "3"], "8\n"],
    [["16", "sqrt"], "4\n"],
  ];

  for (const [args, expectedOutput] of examples) {
    const result = spawnSync(process.execPath, [calculatorPath, ...args], {
      encoding: "utf8",
    });

    assert.equal(result.status, 0);
    assert.equal(result.stdout, expectedOutput);
    assert.equal(result.stderr, "");
  }
});

test("a CLI informa divisão por zero e encerra com erro", () => {
  const result = spawnSync(
    process.execPath,
    [calculatorPath, "20", "/", "0"],
    { encoding: "utf8" },
  );

  assert.equal(result.status, 1);
  assert.equal(result.stdout, "");
  assert.match(result.stderr, /dividir por zero/i);
});

test("a CLI informa erros de módulo por zero e raiz negativa", () => {
  const zeroModulo = spawnSync(
    process.execPath,
    [calculatorPath, "10", "%", "0"],
    { encoding: "utf8" },
  );
  assert.equal(zeroModulo.status, 1);
  assert.match(zeroModulo.stderr, /módulo por zero/i);

  const negativeSquareRoot = spawnSync(
    process.execPath,
    [calculatorPath, "-1", "sqrt"],
    { encoding: "utf8" },
  );
  assert.equal(negativeSquareRoot.status, 1);
  assert.match(negativeSquareRoot.stderr, /número negativo/i);
});

test("a CLI valida a quantidade de argumentos e os operandos", () => {
  const missingArguments = spawnSync(process.execPath, [calculatorPath, "2"], {
    encoding: "utf8",
  });
  assert.equal(missingArguments.status, 1);
  assert.match(missingArguments.stderr, /uso:/i);

  const invalidOperand = spawnSync(
    process.execPath,
    [calculatorPath, "dois", "+", "3"],
    { encoding: "utf8" },
  );
  assert.equal(invalidOperand.status, 1);
  assert.match(invalidOperand.stderr, /operandos devem ser números válidos/i);
});
