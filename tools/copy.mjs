import { copyExample } from './source.mjs'
const [id, destination, ...rest] = process.argv.slice(2)
if (!id || !destination || rest.length) {
  console.error('Usage: npm run copy -- ticket-booth ../my-app')
  process.exitCode = 1
} else {
  try {
    copyExample(id, destination)
    console.log(
      'Copied ' +
        id +
        ' to ' +
        JSON.stringify(destination) +
        '. Open that folder, run npm ci, then npm run dev.',
    )
  } catch (error) {
    console.error(
      error.code === 'EEXIST'
        ? 'That destination already exists. Choose a new directory.'
        : error.message,
    )
    process.exitCode = 1
  }
}
