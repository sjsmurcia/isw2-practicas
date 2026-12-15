# Bitácora · Práctica 9 — Sesión agéntica documentada

**Estudiante:** Jessel Murcia
**Asistente de IA:** Claude (Claude Code)
**Feature:** abonos parciales en la calculadora de fiados de la práctica 4. Un abono reduce el saldo antes de calcular la mora.

## 1. El contrato: mis tests, antes del código

Las reglas las definí yo y la IA las pasó a código tal cual, en [abonos.test.js](./abonos.test.js). Se commitearon en rojo, antes de la implementación (ver la historia de commits).

| Caso | Resultado esperado |
|---|---|
| Monto 1000, abono 400, 10 días vencidos | Mora 30 (5 % del saldo de 600) |
| Monto 0 | Error: el monto debe ser mayor que 0 |
| Abono igual al monto | Error: el abono debe ser menor que el monto |
| Abono mayor que el monto | Error: el abono debe ser menor que el monto |
| Días vencidos que no son número | Error: los días vencidos deben ser un número |

El caso normal usa la regla de la práctica 4 (5 % de mora si hay días vencidos), aplicada al saldo. Lo propuso la IA y lo acepté.

## 2. Prompts clave

1. «monto no puede ser 0, abono menor al monto total, los dias de mora si no error» → las reglas del contrato.
2. Le pedí a la IA dos versiones de la implementación para compararlas.
3. «acepto la A, reutiliza calcularMora (principio 4)» → la decisión.

## 3. Qué propuso la IA

**Versión A** (la que quedó en [abonos.js](./abonos.js)): valida el monto y el abono, resta el abono y le pasa el saldo a `calcularMora` de la práctica 4.

```js
function calcularMoraConAbono(monto, abono, diasVencidos) {
    if (!(monto > 0)) throw new Error('el monto debe ser mayor que 0');
    if (!(abono < monto)) throw new Error('el abono debe ser menor que el monto');
    const saldo = monto - abono;
    return calcularMora(saldo, diasVencidos);
}
```

**Versión B** (la alternativa): repite la validación de los días y el 5 % dentro de la función nueva.

```js
function calcularMoraConAbono(monto, abono, diasVencidos) {
    if (monto == 0) throw new Error('el monto debe ser mayor que 0');
    if (abono >= monto) throw new Error('el abono debe ser menor que el monto');
    if (typeof diasVencidos !== 'number' || Number.isNaN(diasVencidos)) throw new Error('los dias vencidos deben ser un numero');
    if (diasVencidos > 0) return (monto - abono) * 0.05;
    return 0;
}
```

## 4. Mi crítica del diff

1. **Acepto la A porque reutiliza `calcularMora`** (principio 4, DRY). La regla del 5 % y la validación de los días quedan en un solo lugar: si cambia la tasa de mora, se cambia en la práctica 4 y la práctica 9 la sigue sin tocarla. La B copia las dos cosas.

## 5. Resultado

- Los 5 tests pasan, y los de las prácticas 4 y 5 siguen en verde.
- El pipeline de CI corre las tres suites en cada push y PR.
