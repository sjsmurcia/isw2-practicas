# ADR-001 · Estilo de arquitectura de Mercadito

- **Estado:** Aceptado
- **Fecha:** 2026-11-30
- **Autor:** Jessel Murcia
- **Curso:** Ingeniería de Software II · Práctica 7

## Contexto

Mercadito es un sistema web para una pulpería de barrio: registra ventas, controla el inventario y lleva la
cuenta de fiados de cada cliente. Hay que elegir el estilo de arquitectura del backend antes de seguir construyendo.

Fuerzas que pesan en la decisión:

- **Equipo:** una sola persona desarrolla, despliega y mantiene el sistema.
- **Carga:** una pulpería, pocos usuarios simultáneos (dueño y cajero). No hay picos que obliguen a escalar por partes.
- **Dominio acoplado:** una venta al fiado toca tres cosas a la vez: registra la venta, descuenta inventario y sube
  la deuda del cliente. Si una falla, las tres deben deshacerse.
- **Presupuesto:** el costo de infraestructura y de operación debe ser el mínimo posible.
- **Stack ya definido:** React + Tailwind en el frontend, Node.js + Express + Prisma en el backend y PostgreSQL.

Atributos de calidad priorizados, en orden: **integridad de los datos**, **mantenibilidad** y **bajo costo de
operación**. La escalabilidad independiente por módulo no es una necesidad actual.

## Opciones

### Opción 1 · Monolito modular

Una sola aplicación Express, un solo despliegue y una sola base de datos, pero con el código dividido en módulos
por dominio (ventas, inventario, fiados, reportes). Cada módulo expone una interfaz pública y no accede a las
tablas de otro módulo directamente.

- **A favor:** una venta al fiado se resuelve en una sola transacción de PostgreSQL; un solo despliegue y un solo
  log que revisar; se prueba y se depura en una máquina; es el costo más bajo de las tres.
- **En contra:** todo escala junto; un error grave puede tumbar el sistema completo; los límites entre módulos
  dependen de disciplina, porque nada impide técnicamente saltárselos.

### Opción 2 · Microservicios

Un servicio por dominio (ventas, inventario, fiados, reportes), cada uno con su base de datos y su despliegue,
comunicados por HTTP o por mensajes.

- **A favor:** cada servicio escala y se despliega por separado; una falla queda aislada; los límites son físicos.
- **En contra:** la venta al fiado pasa a ser una transacción distribuida (sagas, compensaciones, consistencia
  eventual) para un problema que hoy resuelve un `COMMIT`; aparecen red, descubrimiento de servicios, trazas
  distribuidas y varios pipelines; es demasiada operación para una persona y resuelve una escala que la pulpería no tiene.

### Opción 3 · Serverless

Cada operación es una función en la nube (FaaS) detrás de un API Gateway, con base de datos administrada.

- **A favor:** no hay servidor que administrar; se paga por uso; escala sola.
- **En contra:** arranques en frío en el mostrador, donde el cajero necesita respuesta inmediata; las conexiones
  de Prisma a PostgreSQL desde funciones efímeras exigen un pool externo; fuerte dependencia del proveedor; es más
  difícil reproducir el entorno en local; y el sistema queda atado a una conexión estable hacia la nube.

### Comparación

| Criterio | Monolito modular | Microservicios | Serverless |
|---|---|---|---|
| Integridad en la venta al fiado | Transacción ACID local | Saga / consistencia eventual | Transacción posible, conexiones frágiles |
| Mantenibilidad con una persona | Alta | Baja | Media |
| Costo de operación | Bajo | Alto | Bajo, pero variable |
| Escalabilidad por módulo | No | Sí | Sí |
| Complejidad de despliegue | Un artefacto | Varios servicios | Muchas funciones |

## Decisión

Se adopta el **monolito modular** (opción 1).

Se prioriza la integridad de los datos y la mantenibilidad sobre la escalabilidad independiente: los fiados son
dinero, y la venta al fiado necesita una transacción que el monolito da sin costo adicional. Microservicios y
serverless resuelven problemas de escala y de equipos grandes que Mercadito no tiene, y los pagarían con
complejidad operativa que una sola persona no puede sostener (KISS y YAGNI).

Reglas que hacen que el monolito sea modular y no una bola de lodo:

1. Una carpeta por módulo: `ventas`, `inventario`, `fiados`, `reportes`.
2. Cada módulo expone un servicio público; los demás solo lo usan a través de él.
3. Ningún módulo consulta las tablas de otro: pide el dato al servicio dueño.
4. Las transacciones que cruzan módulos las coordina el caso de uso (por ejemplo `registrarVenta`), no el controlador.

## Consecuencias

**Positivas**

- Un solo despliegue, un solo repositorio y un solo log: menos piezas que pueden fallar.
- La venta al fiado es atómica: o se registran venta, inventario y deuda, o no se registra nada.
- Las pruebas de integración corren contra una sola aplicación y una sola base de datos.
- Si un módulo necesita escalar por separado algún día, sus límites ya están marcados para extraerlo.

**Negativas**

- No se puede escalar un módulo sin escalar todo el sistema.
- Una falla no controlada en un módulo afecta al sistema completo.
- Los límites entre módulos no los impone la infraestructura: hay que cuidarlos en la revisión de cada pull request.
- Un solo esquema de base de datos: una migración mal hecha afecta a todos los módulos.

**Cuándo revisar esta decisión**

Si Mercadito pasa a atender varias pulperías con carga muy desigual entre módulos, o si el equipo crece al punto
de estorbarse en un mismo despliegue, se abre un nuevo ADR que reemplace a este.

## Diagrama

```mermaid
flowchart TB
    dueno(["Dueño"])
    cajero(["Cajero"])

    spa["Aplicación web<br/>React + Tailwind CSS"]

    subgraph api["API · Node.js + Express · un solo despliegue"]
        direction TB
        http["Capa HTTP<br/>rutas y controladores"]
        subgraph modulos["Módulos de dominio"]
            direction LR
            ventas["Ventas"]
            inventario["Inventario"]
            fiados["Fiados"]
            reportes["Reportes"]
        end
        prisma["Acceso a datos<br/>Prisma"]
        http --> ventas
        http --> inventario
        http --> fiados
        http --> reportes
        ventas -- "descuenta existencias" --> inventario
        ventas -- "carga la deuda" --> fiados
        ventas --> prisma
        inventario --> prisma
        fiados --> prisma
        reportes --> prisma
    end

    db[("PostgreSQL<br/>una sola base de datos")]

    dueno --> spa
    cajero --> spa
    spa -- "JSON / HTTPS" --> http
    prisma -- "una transacción por caso de uso" --> db
```
