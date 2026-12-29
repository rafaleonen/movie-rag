// Duração em minutos no formato do desenho: 180 vira "3h 0min", 95 vira "1h 35min".
export function formatRuntime(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return h > 0 ? `${h}h ${m}min` : `${m}min`
}

// Número com separador de milhar em português: 24318 vira "24.318".
export function formatCount(value: number): string {
  return value.toLocaleString('pt-BR')
}
