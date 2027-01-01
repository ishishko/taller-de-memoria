---
dominio: _transversal/proceso
prefijo: PRC
---

# Proceso

### PRC-01 · El plan se versiona antes que el código
Cada iteración tiene un único plan aprobado por la persona y versionado antes de modificar la aplicación. El contenido diario que no cambia reglas queda exceptuado.
- Código: no aplica — procedimiento de trabajo
- Pruebas: sin prueba — depende de una decisión humana

### PRC-02 · Alcance de la autorización
Aprobar un plan autoriza los commits de sus fases en la rama del plan. El merge a `main` y abrir el sitio a los buscadores requieren una autorización propia.
- Código: .githooks/pre-push
- Pruebas: sin prueba — la autorización es humana; el hook sólo evita el push directo por error

### PRC-03 · Reglas trazables
Cada regla declara código y pruebas existentes, o el motivo de la excepción. El código y las pruebas sólo citan reglas vigentes.
- Código: scripts/check-spec.mjs
- Pruebas: sin prueba — el verificador corre en GitHub Actions sobre el repositorio real

### PRC-04 · Pruebas congeladas
Con subagentes, las pruebas se aprueban en rojo y se congelan antes de implementar. Quien implementa no las modifica.
- Código: .claude/hooks/limitar-escritura.mjs
- Pruebas: sin prueba — el control es la comparación de hashes y la revisión del orquestador
