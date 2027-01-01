import { idsDe } from '../../catalogo/objetos'
import { elegir, mezclar } from '../azar'
import type { Motor, Recuerdo } from '../contratos'

export interface ParamsPedido {
  objetivos: number
}

export interface RondaPedido {
  objetivos: readonly string[]
  /** Los pedidos y la misma cantidad de ajenos, mezclados. */
  opciones: readonly string[]
}

/** Ids marcados. */
export type RespuestaPedido = readonly string[]

// PED-01: los pedidos vuelven en el recuerdo diferido; lo que se ofreció ya no sirve como opción incorrecta.
export function recuerdo({ objetivos, opciones }: RondaPedido): Recuerdo {
  return { objetivos: [...objetivos], vistos: [...opciones] }
}

export const motor: Motor<ParamsPedido, RondaPedido, RespuestaPedido> = {
  generar({ objetivos }, azar) {
    // PED-01: pedidos y ajenos salen del mismo sorteo sin repetir, y se mezclan otra vez para no delatarlos.
    const ids = elegir(idsDe('repuesto'), objetivos * 2, azar)
    return { objetivos: ids.slice(0, objetivos), opciones: mezclar(ids, azar) }
  },

  // PED-01: se lee una vez y se marca una vez.
  pasos: () => [
    { tipo: 'observar', indice: 0 },
    { tipo: 'responder', indice: 0 },
  ],

  consigna: (_ronda, paso) => (paso.tipo === 'observar' ? 'Leé el pedido.' : 'Marcá los repuestos del pedido.'),

  respuestaVacia: () => [],

  listo: (_ronda, respuesta, paso) => paso.tipo === 'observar' || respuesta.length > 0,

  respuestaCorrecta: (ronda) => [...ronda.objetivos],

  respuestaTodo: (ronda) => [...ronda.opciones],

  corregir({ objetivos }, respuesta) {
    const marcados = new Set(respuesta)
    const total = objetivos.length
    const aciertos = objetivos.filter((id) => marcados.has(id)).length
    const deMas = marcados.size - aciertos
    // PED-02: lo marcado de más resta, así marcar todo no da ventaja; errores son los de más y los que faltaron.
    return {
      objetivos: total,
      aciertos,
      errores: deMas + total - aciertos,
      precision: Math.max(0, aciertos - deMas) / total,
    }
  },

  validar({ objetivos, opciones }, params) {
    const problemas: string[] = []
    const repuestos = new Set<string>(idsDe('repuesto'))
    // PED-01: tantos pedidos como diga el nivel y la misma cantidad de ajenos, todos repuestos distintos.
    if (objetivos.length !== params.objetivos) problemas.push('La cantidad de pedidos no es la del nivel.')
    if (opciones.length !== params.objetivos * 2) problemas.push('Las opciones no son el doble de los pedidos.')
    if (new Set(objetivos).size !== objetivos.length) problemas.push('Hay pedidos repetidos.')
    if (new Set(opciones).size !== opciones.length) problemas.push('Hay opciones repetidas.')
    if (objetivos.some((id) => !opciones.includes(id))) problemas.push('Falta un pedido entre las opciones.')
    if ([...objetivos, ...opciones].some((id) => !repuestos.has(id))) problemas.push('Hay algo que no es un repuesto.')
    return problemas
  },
}
