#!/usr/bin/env node
// PRC-04: limita dónde escribe cada rol.
//   solo-pruebas → el escritor de pruebas sólo escribe pruebas
//   sin-pruebas  → el implementador no escribe ninguna
import { relative, resolve, sep } from 'node:path'

const modo = process.argv[2]
const cortar = (motivo) => {
  console.error(`limitar-escritura: ${motivo}`)
  process.exit(2)
}
let entrada = ''
for await (const parte of process.stdin) entrada += parte
let datos
try {
  datos = JSON.parse(entrada)
} catch {
  cortar('entrada ilegible; se bloquea por precaución')
}
const destino = datos?.tool_input?.file_path ?? datos?.tool_input?.notebook_path
if (!destino) process.exit(0)

const raiz = resolve(process.env.CLAUDE_PROJECT_DIR ?? process.cwd())
const ruta = relative(raiz, resolve(raiz, destino)).split(sep).join('/')
const esPrueba = ruta.startsWith('pruebas/') || /\.(test|spec)\.ts$/.test(ruta)

if (ruta.startsWith('..')) cortar(`${destino} está fuera del repositorio`)
if (modo === 'solo-pruebas' && !esPrueba) cortar(`este rol sólo escribe pruebas (intentó ${ruta})`)
if (modo === 'sin-pruebas' && esPrueba) cortar(`este rol no edita pruebas (intentó ${ruta})`)
if (modo !== 'solo-pruebas' && modo !== 'sin-pruebas') cortar(`modo desconocido «${modo}»`)
