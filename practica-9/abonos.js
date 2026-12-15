const { calcularMora } = require('../practica-4/fiados.js');

function calcularMoraConAbono(monto, abono, diasVencidos) {
    if (!(monto > 0)) {
        throw new Error('el monto debe ser mayor que 0');
    }
    if (!(abono < monto)) {
        throw new Error('el abono debe ser menor que el monto');
    }
    const saldo = monto - abono;
    return calcularMora(saldo, diasVencidos);
}

module.exports = { calcularMoraConAbono };
