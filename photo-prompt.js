const scenes={
  shells:'sorting seashells by color on a seaside windowsill',
  plants:'tending a pot of little sunflowers in a window garden',
  code:'debugging a tiny program on a laptop, a desk light beside it',
  bubbles:'chasing iridescent soap bubbles by the window',
  score:'annotating a piano score in a silent practice room by lamplight',
  morning:'enjoying sunlight by an open window with breakfast',
  book:'reading a favorite book in a tiny library',
  work:'organizing ideas at a desk with a laptop and notebooks',
  rest:'taking a nap under a soft blanket',
  clouds:'watching clouds from a balcony',
  stars:'stargazing from a rooftop',
  dream:'planning tomorrow in a cozy room',
  music:'playing music at a piano in a practice room',
  tea:'enjoying a tea break at a cafe',
  sketch:'sketching in a notebook by a window',
  snack:'enjoying a colorful pastry at a bakery'
}
const moods={playful:'playful and curious',focused:'focused and absorbed',quiet:'calm and gentle'}
const lights=['soft morning sunshine','bright afternoon daylight','warm sunset','gentle nighttime lamplight']

export function photoPrompt({key,profile,period}){
  if(!Object.hasOwn(scenes,key) || !Object.hasOwn(moods,profile) || !Number.isInteger(period) || !lights[period])throw Error('invalid')
  return 'Create a single candid illustrated snapshot of the exact same companion as in the reference. Preserve silhouette, facial features, colors, proportions, clothing, accessories and art style. Recompose the pose and setting. No writing, borders, captions or extra characters. Scene: '+scenes[key]+'. Mood: '+moods[profile]+'. Lighting: '+lights[period]+'.'
}
