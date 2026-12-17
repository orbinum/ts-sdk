# Cliente del indexer en ts-sdk (propuesta)

Documento local de diseño: no va en el repositorio. Fecha: 2026-12-17.

**Estado:** aplazado. No entra en la 0.1.1; si se hace, sale en una versión menor posterior.

## Qué es

Un cliente tipado para leer los datos EVM del **indexer** por HTTP. No es el cliente EVM que
ts-sdk ya tiene en `src/chain/evm`, que habla con el **nodo** por JSON-RPC.

Hoy cada app construye las URL a mano y define sus propios tipos:

- `privacy-explorer/src/services/indexer/resources/evm/`
- `app/src/services/indexer/resources/chain/evm/evm-resource.ts`

## Cómo se usaría

Nombres orientativos:

```ts
const indexer = new IndexerClient('https://…');

await indexer.evm.transaction(hash);
await indexer.evm.logs({ address, topic0 });
await indexer.evm.internalTransactions({ txHash });
```

## Rutas que cubriría

| Ruta | Filtros | Notas |
|---|---|---|
| `GET /evm/transactions` | `address`, `blockNumber` | incluye los campos nuevos (abajo) |
| `GET /evm/transactions/:hash` | | 404 si no existe |
| `GET /evm/transfers` | `address`, `blockNumber` | ERC-20, 721 y 1155 |
| `GET /evm/logs` | `address`, `txHash`, `blockNumber`, `topic0` | nueva; exige al menos un filtro |
| `GET /evm/internal-transactions` | `address`, `txHash`, `blockNumber` | nueva; exige al menos un filtro |

Las listas aceptan `page` y `limit`, y devuelven `{ data, pagination }`.

Campos nuevos de una transacción: `gasLimit`, `txType`, `maxFeePerGas`, `maxPriorityFeePerGas`,
`effectiveGasPrice`, `cumulativeGasUsed` y `contractAddress`.

## Detalles que el cliente debe documentar

- Los importes en wei llegan como texto decimal (u256). No se deben convertir a `number`.
- Un log con `source: "private_call"` lleva en `txHash` el hash del extrinsic, en `logIndex` el
  índice del evento en el bloque, y `transactionIndex` nulo.
- `/evm/internal-transactions` está vacía si el writer no corre con `EVM_TRACING=true`.
- El `value` de un `delegatecall` es el de la llamada que lo contiene: no mueve fondos y no se suma.
- En una creación fallida, `toAddress` es nulo.

## A favor

- Un solo sitio para las rutas y los tipos, compartido por el explorer y el Hub.
- Útil para desarrolladores externos.

## En contra

- ts-sdk hoy solo habla con el nodo; esto lo ata a otra API.
- Esa API todavía cambia, y cada ruta nueva obligaría a publicar una versión.

## Decisión

No hacerlo ahora. Los logs, las transacciones internas y los campos nuevos se añaden directamente
en `privacy-explorer/src/services/indexer/resources/evm/`.

Retomarlo cuando la API esté estable, previsiblemente tras la migración de Frontier a
pallet-revive. En ese momento:

1. Mover a ts-sdk los recursos y tipos del explorer.
2. Reemplazar con ellos los del Hub.
3. Publicar la versión menor.
