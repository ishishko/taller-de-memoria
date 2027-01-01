import { defineStore } from 'pinia'
import { ref } from 'vue'
import { crearAlmacenLocal } from './almacen'
import { datosVacios, type Ajustes, type Datos, type Progreso, type RecuerdoPendiente, type RegistroRonda } from './modelo'

export const claveProgreso = (juego: string, modalidad: string): string => `${juego}/${modalidad}`

const AVISO_LEER =
  'No pudimos leer los datos guardados. Podés jugar igual; si había algo dañado, dejamos una copia aparte.'
const AVISO_GUARDAR = 'No se puede guardar en este navegador. Podés jugar igual, pero el historial se pierde al cerrar.'

export const useDatos = defineStore('datos', () => {
  const almacen = crearAlmacenLocal(() => window.localStorage)
  const datos = ref<Datos>(datosVacios())
  const aviso = ref('')

  function cargar() {
    const leido = almacen.leer()
    datos.value = leido.ok ? leido.valor : datosVacios()
    aviso.value = leido.ok ? '' : AVISO_LEER
  }

  // DAT-02: si guardar falla, se avisa y se sigue con los datos en memoria.
  function cambiar(hacer: (actual: Datos) => void) {
    hacer(datos.value)
    if (!almacen.guardar(datos.value).ok) aviso.value = AVISO_GUARDAR
  }

  function reemplazar(nuevos: Datos) {
    cambiar(() => (datos.value = nuevos))
  }

  function borrarTodo(): boolean {
    datos.value = datosVacios()
    const borrado = almacen.borrar().ok
    if (!borrado) aviso.value = AVISO_GUARDAR
    return borrado
  }

  cargar()
  // Otra pestaña guardó algo: se toma lo suyo para no pisarlo.
  window.addEventListener('storage', cargar)

  return {
    datos,
    aviso,
    reemplazar,
    borrarTodo,
    registrar: (ronda: RegistroRonda) => {
      cambiar((d) => d.rondas.push(ronda))
      // DAT-05: pide que el navegador no borre los datos por falta de espacio. Si dice que no, se sigue igual.
      if (datos.value.rondas.length === 1) void navigator.storage?.persist?.().catch(() => false)
    },
    practicado: (juego: string) =>
      cambiar((d) => {
        if (!d.practicados.includes(juego)) d.practicados.push(juego)
      }),
    guardarProgreso: (clave: string, progreso: Progreso) => cambiar((d) => (d.progreso[clave] = progreso)),
    ocultarEjemplo: (juego: string, dia: string | null) =>
      cambiar((d) => {
        const { [juego]: _, ...otros } = d.ejemplos ?? {}
        d.ejemplos = dia ? { ...otros, [juego]: dia } : otros
      }),
    guardarAjustes: (ajustes: Ajustes) => cambiar((d) => (d.ajustes = ajustes)),
    guardarRecuerdo: (recuerdo: RecuerdoPendiente | null) => cambiar((d) => (d.recuerdo = recuerdo)),
  }
})
