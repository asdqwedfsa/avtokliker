import { configureStore, createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit'
import { seedCars } from './data'
import type { Car, GameEvent, GameState } from './types'

const STORAGE_KEY = 'autoclicker-save-v1'
const initialState: GameState = (() => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<GameState>
      if (Array.isArray(parsed.cars) && typeof parsed.credits === 'number') {
        return { cars: parsed.cars, credits: parsed.credits, totalClicks: parsed.totalClicks ?? 0, clickPower: parsed.clickPower ?? 1, upgrades: parsed.upgrades ?? {}, history: parsed.history ?? [] }
      }
    }
  } catch { /* Повреждённое сохранение заменяется демо-данными. */ }
  return { cars: seedCars, credits: 2450, totalClicks: 0, clickPower: 1, upgrades: {}, history: [] }
})()

function addEvent(state: GameState, title: string, detail: string, value: number) {
  const event: GameEvent = { id: nanoid(), title, detail, value, time: new Date().toISOString() }
  state.history.unshift(event)
  state.history = state.history.slice(0, 100)
}

const gameSlice = createSlice({
  name: 'game', initialState,
  reducers: {
    click(state) { state.credits += state.clickPower; state.totalClicks += 1; addEvent(state, 'Клик', `+${state.clickPower} CR`, state.clickPower) },
    buyUpgrade(state, action: PayloadAction<{ id: string; title: string; cost: number; power: number }>) {
      const item = action.payload
      if (state.credits < item.cost) return
      state.credits -= item.cost; state.clickPower += item.power; state.upgrades[item.id] = (state.upgrades[item.id] ?? 0) + 1
      addEvent(state, 'Улучшение куплено', item.title, -item.cost)
    },
    addCar(state, action: PayloadAction<Omit<Car, 'id'>>) { state.cars.unshift({ ...action.payload, id: nanoid() }); addEvent(state, 'Новый автомобиль', action.payload.title, 0) },
    updateCar(state, action: PayloadAction<Car>) { const index = state.cars.findIndex(car => car.id === action.payload.id); if (index >= 0) state.cars[index] = action.payload },
    deleteCar(state, action: PayloadAction<string>) { const car = state.cars.find(item => item.id === action.payload); state.cars = state.cars.filter(item => item.id !== action.payload); if (car) addEvent(state, 'Автомобиль удалён', car.title, 0) },
    toggleFavorite(state, action: PayloadAction<string>) { const car = state.cars.find(item => item.id === action.payload); if (car) car.isFavorite = !car.isFavorite },
    importCars(state, action: PayloadAction<Car[]>) { state.cars = action.payload },
  },
})

export const { click, buyUpgrade, addCar, updateCar, deleteCar, toggleFavorite, importCars } = gameSlice.actions
export const store = configureStore({ reducer: { game: gameSlice.reducer } })
store.subscribe(() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(store.getState().game)) } catch { /* Хранилище браузера может быть заполнено или отключено. */ } })
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
