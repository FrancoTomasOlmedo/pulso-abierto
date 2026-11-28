import type { Moneda } from '../tipos'

export const MONEDAS: Moneda[] = [
  { id: 'bitcoin', nombre: 'Bitcoin', simbolo: 'BTC' },
  { id: 'ethereum', nombre: 'Ethereum', simbolo: 'ETH' },
  { id: 'solana', nombre: 'Solana', simbolo: 'SOL' },
]

export const buscarMoneda = (id: string | undefined): Moneda | undefined =>
  MONEDAS.find((moneda) => moneda.id === id)
