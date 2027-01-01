import { dibujos } from './dibujos'

export type Categoria = 'herramienta' | 'repuesto' | 'camion'
export type IdObjeto = keyof typeof dibujos
export interface Objeto {
  id: IdObjeto
  nombre: string
  categoria: Categoria
}

// CAT-01: único lugar donde se agregan objetos; los juegos los piden por categoría.
export const objetos: readonly Objeto[] = [
  { id: 'pinza', nombre: 'Pinza', categoria: 'herramienta' },
  { id: 'martillo', nombre: 'Martillo', categoria: 'herramienta' },
  { id: 'llave', nombre: 'Llave', categoria: 'herramienta' },
  { id: 'serrucho', nombre: 'Serrucho', categoria: 'herramienta' },
  { id: 'linterna', nombre: 'Linterna', categoria: 'herramienta' },
  { id: 'embudo', nombre: 'Embudo', categoria: 'herramienta' },
  { id: 'barreta', nombre: 'Barreta', categoria: 'herramienta' },
  { id: 'francesa', nombre: 'Francesa', categoria: 'herramienta' },
  { id: 'tenaza', nombre: 'Tenaza', categoria: 'herramienta' },
  { id: 'prensa', nombre: 'Prensa', categoria: 'herramienta' },
  { id: 'metro', nombre: 'Metro', categoria: 'herramienta' },
  { id: 'aceitera', nombre: 'Aceitera', categoria: 'herramienta' },
  { id: 'bateria', nombre: 'Batería', categoria: 'repuesto' },
  { id: 'cubierta', nombre: 'Cubierta', categoria: 'repuesto' },
  { id: 'volante', nombre: 'Volante', categoria: 'repuesto' },
  { id: 'espiral', nombre: 'Espiral', categoria: 'repuesto' },
  { id: 'piston', nombre: 'Pistón', categoria: 'repuesto' },
  { id: 'tuerca', nombre: 'Tuerca', categoria: 'repuesto' },
  { id: 'fusible', nombre: 'Fusible', categoria: 'repuesto' },
  { id: 'motor', nombre: 'Motor', categoria: 'repuesto' },
  { id: 'lamparita', nombre: 'Lamparita', categoria: 'repuesto' },
  { id: 'palanca', nombre: 'Palanca', categoria: 'repuesto' },
  { id: 'escobilla', nombre: 'Escobilla', categoria: 'repuesto' },
  { id: 'tornillo', nombre: 'Tornillo', categoria: 'repuesto' },
  { id: 'turbo', nombre: 'Turbo', categoria: 'repuesto' },
  { id: 'llanta', nombre: 'Llanta', categoria: 'repuesto' },
  { id: 'engranaje', nombre: 'Engranaje', categoria: 'repuesto' },
  { id: 'bujia', nombre: 'Bujía', categoria: 'repuesto' },
  { id: 'correa', nombre: 'Correa', categoria: 'repuesto' },
  { id: 'optica', nombre: 'Óptica', categoria: 'repuesto' },
  { id: 'radiador', nombre: 'Radiador', categoria: 'repuesto' },
  { id: 'filtro', nombre: 'Filtro', categoria: 'repuesto' },
  { id: 'bocina', nombre: 'Bocina', categoria: 'repuesto' },
  { id: 'espejo', nombre: 'Espejo', categoria: 'repuesto' },
  { id: 'disco', nombre: 'Disco', categoria: 'repuesto' },
  { id: 'cano', nombre: 'Escape', categoria: 'repuesto' },
  { id: 'furgon', nombre: 'Furgón', categoria: 'camion' },
  { id: 'cisterna', nombre: 'Cisterna', categoria: 'camion' },
  { id: 'volcador', nombre: 'Volcador', categoria: 'camion' },
  { id: 'auxilio', nombre: 'Auxilio', categoria: 'camion' },
  { id: 'playo', nombre: 'Playo', categoria: 'camion' },
]

const porId = new Map<string, Objeto>(objetos.map((objeto) => [objeto.id, objeto]))

export function objeto(id: string): Objeto {
  const encontrado = porId.get(id)
  if (!encontrado) throw new Error(`No existe el objeto ${id}`)
  return encontrado
}

export const idsDe = (...categorias: Categoria[]): IdObjeto[] =>
  objetos.filter((o) => categorias.includes(o.categoria)).map((o) => o.id)
