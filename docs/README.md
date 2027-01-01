# Documentación

| Dónde | Qué |
|---|---|
| [spec/INDICE.md](spec/INDICE.md) | Reglas vigentes por dominio, vinculadas con código y pruebas |
| [planes/](planes/) | El plan en curso, su walkthrough y los pendientes |

Los comandos, el ciclo y git están en [AGENTS.md](../AGENTS.md).

## Qué va acá

Sólo documentación **viva**: cómo funciona el sitio hoy. Si cambia el comportamiento, su regla y su flujo
cambian en el mismo PR. No van bitácoras ni informes de sesión.

`docs/spec/` describe lo implementado. Lo que todavía no existe está en el plan y pasa a `spec/` en la fase que
lo implementa.

Cada dominio tiene `reglas.md` y, si tiene pantalla, `flujo.md`. Una regla se escribe así:

```
### PRE-01 · Título
Qué se cumple, en una o dos oraciones.
- Código: src/archivo.ts
- Pruebas: pruebas/archivo.spec.ts
- Motivo: opcional, sólo si no es evidente.
```

`Código: no aplica — motivo` y `Pruebas: sin prueba — motivo` son excepciones explícitas. Los números retirados
no se reutilizan.

## Ciclo de vida de los planes

Una iteración empieza con un solo plan, `01_plan_<tema>.md`. Al terminar de implementar se agrega
`01_Walkthrough_<tema>.md`, en dos partes:

1. **Implementación:** resultado, interfaz, datos, pruebas, estado de cierre y camino por fase (qué se hizo,
   problemas, desvíos y cómo verificarlo).
2. **Recorrido en pantalla:** preparación, pasos numerados con su resultado esperado y lista final de
   invariantes.

Cuando se abre la iteración siguiente, el plan y su walkthrough se eliminan en el PR que trae el nuevo. Lo
pendiente pasa a `00_pendientes_fuera_de_scope.md` y las reglas a `spec/`. Un pendiente resuelto se borra en el
PR que lo resuelve.
