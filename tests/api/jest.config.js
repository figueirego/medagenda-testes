module.exports = {
  rootDir: "../..",
  testMatch: ["<rootDir>/tests/api/**/*.test.js"],
  testEnvironment: "node",
  testTimeout: 30000,
  // Os testes batem em uma API real; rodar em série evita corrida por horários/slot.
  maxWorkers: 1,
};
