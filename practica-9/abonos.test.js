const { calcularMoraConAbono } = require('./abonos.js');

function assertEqual(actual, esperado) {
    if (actual !== esperado) {
        throw new Error(`esperado: ${esperado}, obtuve: ${actual}`);
    }
}

function assertThrows(fn, mensajeEsperado) {
    try {
        fn();
    } catch (error) {
        assertEqual(error.message, mensajeEsperado);
        return;
    }
    throw new Error('esperaba que la función lanzara un error');
}

let pasados = 0, fallidos = 0;

function test(nombre, fn) {
    try {
        fn();
        console.log(`✅ ${nombre}`);
        pasados++;
    } catch (error) {
        console.log(`❌ ${nombre} -> ${error.message}`);
        fallidos++;
    }
}

test('abono parcial: la mora es el 5% del saldo (1000 - 400 = 600 -> 30)', () => {
    const mora = calcularMoraConAbono(1000, 400, 10);

    assertEqual(mora, 30);
});

test('monto 0 -> error', () => {
    assertThrows(() => calcularMoraConAbono(0, 0, 10), 'el monto debe ser mayor que 0');
});

test('abono igual al monto -> error', () => {
    assertThrows(() => calcularMoraConAbono(1000, 1000, 10), 'el abono debe ser menor que el monto');
});

test('abono mayor que el monto -> error', () => {
    assertThrows(() => calcularMoraConAbono(1000, 1200, 10), 'el abono debe ser menor que el monto');
});

test('dias vencidos que no son numero -> error', () => {
    assertThrows(() => calcularMoraConAbono(1000, 400, 'diez'), 'los dias vencidos deben ser un numero');
});

console.log(`\n${pasados} pasaron, ${fallidos} fallaron`);
if (fallidos > 0) {
    process.exitCode = 1;
}
