#!/usr/bin/env node
// PRC-03: cada regla declara código y pruebas existentes, y sólo se citan reglas vigentes.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { matchesGlob } from 'node:path'

const archivos = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' })
  .trim()
  .split('\n')
  .filter((archivo) => existsSync(archivo))
const errores = []
const reglas = new Map()
const prefijos = new Set()
const indice = readFileSync('docs/spec/INDICE.md', 'utf8')

for (const archivo of archivos.filter((a) => /^docs\/spec\/.+\/reglas\.md$/.test(a))) {
  const texto = readFileSync(archivo, 'utf8')
  const prefijo = texto.match(/^prefijo: ([A-Z]{3})$/m)?.[1]
  if (!prefijo) {
    errores.push(`${archivo}: falta el prefijo`)
    continue
  }
  if (prefijos.has(prefijo)) errores.push(`${archivo}: prefijo repetido ${prefijo}`)
  prefijos.add(prefijo)
  if (!indice.includes(`](${archivo.slice('docs/spec/'.length)})`)) errores.push(`${archivo}: falta en el índice`)

  for (const bloque of texto.split(/^### /m).slice(1)) {
    const id = bloque.match(/^([A-Z]{3}-\d{2}) · \S/)?.[1]
    if (!id?.startsWith(`${prefijo}-`)) {
      errores.push(`${archivo}: título de regla inválido «${bloque.split('\n')[0]}»`)
      continue
    }
    if (reglas.has(id)) errores.push(`${archivo}: ${id} repetida`)
    const regla = { pruebas: [] }
    for (const [campo, excepcion] of [['Código', 'no aplica — '], ['Pruebas', 'sin prueba — ']]) {
      const valor = bloque.match(new RegExp(`^- ${campo}: (.+)$`, 'm'))?.[1]
      if (!valor) errores.push(`${id}: falta ${campo}`)
      else if (!valor.startsWith(excepcion)) {
        const rutas = valor.split(',').map((ruta) => ruta.trim())
        for (const ruta of rutas) if (!archivos.includes(ruta)) errores.push(`${id}: no existe ${ruta}`)
        if (campo === 'Pruebas') regla.pruebas = rutas
      }
    }
    reglas.set(id, regla)
  }
}

// Una prueba declarada tiene que citar su regla en el título de algún caso.
for (const [id, { pruebas }] of reglas) {
  for (const ruta of pruebas.filter((r) => existsSync(r))) {
    if (!new RegExp(`['"\`](?:[A-Z]{3}-\\d{2}, )*${id}\\b`).test(readFileSync(ruta, 'utf8'))) errores.push(`${id}: ${ruta} no la cita en un título`)
  }
}

const cita = new RegExp(`\\b(?:${[...prefijos].join('|')})-\\d{2}\\b`, 'g')
for (const archivo of archivos.filter((a) => /^(src|pruebas|scripts|public|\.githooks)\//.test(a) || /^[^/]+\.(ts|html)$/.test(a))) {
  for (const [id] of readFileSync(archivo, 'utf8').matchAll(cita)) {
    if (!reglas.has(id)) errores.push(`${archivo}: cita ${id}, que no existe`)
  }
}

const filas = [...indice.matchAll(/^\| ([\w./*-]+) \| ([^|]+) \|$/gm)].filter(([, ruta]) => ruta.includes('/'))
for (const [, ruta, leer] of filas) {
  if (!archivos.some((a) => matchesGlob(a, ruta))) errores.push(`INDICE: ${ruta} no coincide con ningún archivo`)
  for (const doc of leer.split(',')) if (!existsSync(`docs/spec/${doc.trim()}`)) errores.push(`INDICE: no existe ${doc.trim()}`)
}
for (const archivo of archivos.filter((a) => /^(src|public|pruebas|scripts)\//.test(a))) {
  if (!filas.some(([, ruta]) => matchesGlob(archivo, ruta))) errores.push(`INDICE: nadie cubre ${archivo}`)
}

for (const error of errores) console.error(error)
console.log(`check-spec: ${reglas.size} reglas, ${errores.length} errores`)
process.exit(errores.length ? 1 : 0)
