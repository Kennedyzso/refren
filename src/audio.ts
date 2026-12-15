let context: AudioContext | null = null

export function unlockAudio() {
  const AudioCtx = window.AudioContext
  if (!AudioCtx) return
  if (!context) context = new AudioCtx()
  if (context.state === 'suspended') void context.resume()
}

export function beep(enabled: boolean, frequency = 760, duration = 0.08) {
  if (!enabled || !context) return
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.frequency.value = frequency
  oscillator.type = 'sine'
  gain.gain.setValueAtTime(0.0001, context.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.06, context.currentTime + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + duration)
  oscillator.connect(gain)
  gain.connect(context.destination)
  oscillator.start()
  oscillator.stop(context.currentTime + duration)
}

