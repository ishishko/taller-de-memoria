let contexto: AudioContext | undefined

/** Aviso corto y opcional; nunca es la única señal. Si el navegador no puede, se sigue sin sonido. */
export function sonar(tipo: 'paso' | 'final') {
  try {
    contexto ??= new AudioContext()
    void contexto.resume()
    const notas = tipo === 'paso' ? [440] : [440, 660]
    notas.forEach((frecuencia, i) => {
      const ahora = contexto!.currentTime + i * 0.14
      const oscilador = contexto!.createOscillator()
      const volumen = contexto!.createGain()
      oscilador.frequency.value = frecuencia
      volumen.gain.setValueAtTime(0.12, ahora)
      volumen.gain.exponentialRampToValueAtTime(0.001, ahora + 0.13)
      oscilador.connect(volumen).connect(contexto!.destination)
      oscilador.start(ahora)
      oscilador.stop(ahora + 0.13)
    })
  } catch {
    contexto = undefined
  }
}
