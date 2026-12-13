import type { Car } from './types'

export const seedCars: Car[] = [
  { id: 'car-01', title: 'Porsche 911 Turbo S', description: 'Икона скорости и точного управления. Мечта коллекционера с полным приводом.', category: 'Спорткар', status: 'В гараже', price: 18000, acquiredAt: '2026-12-01', isFavorite: true, clickPower: 12, emoji: '🏎️', color: 'lime' },
  { id: 'car-02', title: 'Mercedes-Benz G-Class', description: 'Легендарный внедорожник для города, путешествий и бездорожья.', category: 'Внедорожник', status: 'В гараже', price: 12500, acquiredAt: '2026-12-03', isFavorite: false, clickPower: 8, emoji: '🚙', color: 'sand' },
  { id: 'car-03', title: 'Ferrari F40', description: 'Классический суперкар с гоночным характером и турбированным V8.', category: 'Суперкар', status: 'В пути', price: 42000, acquiredAt: '2026-12-05', isFavorite: true, clickPower: 30, emoji: '🏁', color: 'red' },
  { id: 'car-04', title: 'Nissan Skyline GT-R', description: 'Японская легенда, созданная для тюнинга и ночных заездов.', category: 'Классика', status: 'В гараже', price: 9200, acquiredAt: '2026-11-24', isFavorite: false, clickPower: 6, emoji: '🚗', color: 'blue' },
  { id: 'car-05', title: 'Lamborghini Huracán', description: 'Яркий итальянский суперкар с атмосферным V10.', category: 'Суперкар', status: 'На продаже', price: 26000, acquiredAt: '2026-11-19', isFavorite: false, clickPower: 18, emoji: '🏎️', color: 'gold' },
  { id: 'car-06', title: 'Toyota Supra', description: 'Культовое купе с большим потенциалом доработок.', category: 'Спорткар', status: 'В гараже', price: 7400, acquiredAt: '2026-11-17', isFavorite: true, clickPower: 5, emoji: '🚘', color: 'orange' },
  { id: 'car-07', title: 'Ford Mustang GT', description: 'Американский маслкар с мощным V8 и характерным звуком.', category: 'Классика', status: 'В гараже', price: 6800, acquiredAt: '2026-11-10', isFavorite: false, clickPower: 4, emoji: '🚙', color: 'red' },
  { id: 'car-08', title: 'Audi RS6 Avant', description: 'Практичный универсал с динамикой суперкара.', category: 'Спорткар', status: 'На продаже', price: 11300, acquiredAt: '2026-11-08', isFavorite: false, clickPower: 7, emoji: '🚗', color: 'blue' },
  { id: 'car-09', title: 'Jeep Wrangler Rubicon', description: 'Подготовлен к самым сложным маршрутам и дальним экспедициям.', category: 'Внедорожник', status: 'В пути', price: 8100, acquiredAt: '2026-10-28', isFavorite: true, clickPower: 5, emoji: '🚙', color: 'sand' },
  { id: 'car-10', title: 'McLaren 720S', description: 'Лёгкий британский суперкар с карбоновым монококом.', category: 'Суперкар', status: 'В гараже', price: 33000, acquiredAt: '2026-10-21', isFavorite: false, clickPower: 24, emoji: '🏎️', color: 'orange' },
  { id: 'car-11', title: 'BMW M3 E30', description: 'Легендарная классика автоспорта и раллийных трасс.', category: 'Классика', status: 'В гараже', price: 10500, acquiredAt: '2026-10-14', isFavorite: true, clickPower: 9, emoji: '🚘', color: 'blue' },
  { id: 'car-12', title: 'Range Rover Sport', description: 'Комфортный внедорожник для города и дальних дорог.', category: 'Внедорожник', status: 'На продаже', price: 9700, acquiredAt: '2026-10-05', isFavorite: false, clickPower: 6, emoji: '🚙', color: 'lime' },
]

export const categories = ['Спорткар', 'Внедорожник', 'Классика', 'Суперкар'] as const
