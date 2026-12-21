/** La ocupación elegida: adultos, la edad de cada menor (en años, 0 = menos de 1 año) y habitaciones. */
export type Occupancy = {
  adults: number
  minors: number[]
  rooms: number
}

/** «1 persona», «2 personas». */
export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/** El resumen del trigger: «2 personas, 1 habitación». */
export const occupancySummary = ({ adults, minors, rooms }: Occupancy) =>
  `${plural(adults + minors.length, 'persona', 'personas')}, ${plural(rooms, 'habitación', 'habitaciones')}`

/** El texto de un menor, separado como en la lista de edades: bebé (de 0 a 23 meses) o niño/a. */
export const minorLabel = (age: number) => (age < 2 ? 'Bebé de 0 a 23 meses' : `Niño/a de ${age} años`)
