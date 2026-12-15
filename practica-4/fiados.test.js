const { calcularMora } = require('./fiados.js');
function assertEqual(actual, esperado) {
    if (actual !== esperado) {
        throw new Error(`esperado: ${esperado}, obtuve: ${actual}`);
    }
    return actual;
}

function assertThrows(fn) {
    try {
        fn();
    } catch (error) {
        return;
    }
    throw new Error(`esperaba que la función lanzara un error`);
}
let pasados = 0, fallidos = 0;

function test(nombre, fn) {
    try {
        fn();
        console.log(`✅ ${nombre}`);
        pasados++;
    } catch (error) {
        console.log(`❌ ${nombre}-> ${error.message}`);
        fallidos++;
    }
}

test('monto negativo', () => {
    const monto = 1000;
    const dias = 1;

    assertThrows(() => calcularMora(-monto, dias));
});
test('dias no numericos', () => {
    const monto = 1000;
    const dias = 'uno';

    assertThrows(() => calcularMora(monto, dias));
})

test('1000 con 10 dias vencidos, mora -> 50', ()=>{
    const monto = 1000;
    const dias =10;

    const mora = calcularMora(monto, dias);
    assertEqual(mora, 50);
})
test('0 dias vencidos, mora 0', ()=>{
    const monto = 1000;
    const dias =0;
    const mora = calcularMora(monto, dias);
    assertEqual(mora, 0);

})

test('monto 0 con 5 dias vencidos, mora 0', ()=>{
    const monto = 0;
    const dias =5;
    const mora = calcularMora(monto, dias);
    assertEqual(mora, 0);
})

test('dias NaN lanza error', ()=>{
    const monto= 1000;
    const dias = NaN;
    assertThrows(() => calcularMora(monto, dias));
})

console.log(`\n${pasados} pasaron, ${fallidos} fallaron`);

if (fallidos > 0) {
    process.exitCode = 1;
}
