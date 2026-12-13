export type CarCategory = 'Спорткар' | 'Внедорожник' | 'Классика' | 'Суперкар'
export type CarStatus = 'В гараже' | 'На продаже' | 'В пути'
export interface Car {
  id: string
  title: string
  description: string
  category: CarCategory
  status: CarStatus
  price: number
  acquiredAt: string
  isFavorite: boolean
  clickPower: number
  emoji: string
  color: string
}
export interface GameEvent { id: string; title: string; detail: string; time: string; value: number }
export interface GameState {
  cars: Car[]
  credits: number
  totalClicks: number
  clickPower: number
  upgrades: Record<string, number>
  history: GameEvent[]
}
