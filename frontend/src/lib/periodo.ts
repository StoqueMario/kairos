export type Periodo = 'tudo' | 'dia' | 'semana' | 'mes' | 'ano'

export const PERIODOS: [Periodo, string][] = [['dia', 'Hoje'], ['semana', 'Semana'], ['mes', 'Mês'], ['ano', 'Ano'], ['tudo', 'Tudo']]

// 'YYYY-MM-DD' vira data local (new Date() leria como UTC e voltaria um dia no Brasil)
const ler = (s: string) => (/^\d{4}-\d{2}-\d{2}$/.test(s) ? new Date(`${s}T00:00:00`) : new Date(s))

export function noPeriodo(data: string | null | undefined, p: Periodo, agora = new Date()) {
  if (p === 'tudo') return true
  if (!data) return false
  const d = ler(data)
  if (isNaN(d.getTime())) return false
  const ini = new Date(agora.getFullYear(), p === 'ano' ? 0 : agora.getMonth(), p === 'dia' || p === 'semana' ? agora.getDate() : 1)
  if (p === 'semana') ini.setDate(ini.getDate() - ((ini.getDay() + 6) % 7)) // desde segunda
  return d >= ini && d <= agora
}
