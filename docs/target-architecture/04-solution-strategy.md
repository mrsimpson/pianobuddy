# Solution Strategy

## Blocks That Use a Capability Define It

The blocks that teach and practise state what they need as an interface. Adapters fulfil it. The parent of the adapters
chooses and creates one. So devices, note formats and drawing libraries change without touching the teaching.

| Goal | Approach |
|---|---|
| Honest feedback | Each instrument states what it can recognise. Feedback never claims more. |
| Exact timing | Every played note carries the time it was played. Judging needs no browser and can be replayed in the build. |
| Repertoire cheap to extend | A piece is two files and one entry in the path. The import checks notes and order. |
| Understandable code | One responsibility per block, one folder per block. |

```arc42
:::solution-strategy
id: strategy-ports
title: Consumers define interfaces, adapters fulfil them
addresses: qg-honest, qg-timing, qg-extensible, qg-understandable
:::
```
