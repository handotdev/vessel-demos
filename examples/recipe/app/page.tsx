import { useState } from 'react'
import { useHydrated, type PageProps } from 'vessel-react'
import './style.css'

export const prerender = true
export function load() {
  return {
    servings: 6,
    ingredients: [
      { name: 'thin-skinned oranges', amount: 2, unit: '' },
      { name: 'butter, softened', amount: 120, unit: 'g' },
      { name: 'caster sugar', amount: 150, unit: 'g' },
      { name: 'large eggs', amount: 2, unit: '' },
      { name: 'self-raising flour', amount: 150, unit: 'g' },
    ],
  }
}

function Ingredients({ recipe }: { recipe: ReturnType<typeof load> }) {
  const ready = useHydrated()
  const [batches, setBatches] = useState(1)
  return (
    <section>
      <h2>Ingredients</h2>
      <div className="adjust">
        <button
          type="button"
          disabled={!ready || batches === 1}
          aria-label="Make one fewer cake"
          onClick={() => setBatches(batches - 1)}
        >
          −
        </button>
        <output aria-live="polite">{recipe.servings * batches} servings</output>
        <button
          type="button"
          disabled={!ready || batches === 4}
          aria-label="Make one more cake"
          onClick={() => setBatches(batches + 1)}
        >
          +
        </button>
        <button
          type="button"
          className="reset"
          disabled={!ready || batches === 1}
          onClick={() => setBatches(1)}
        >
          Reset
        </button>
      </div>
      <ul>
        {recipe.ingredients.map(({ name, amount, unit }) => (
          <li key={name}>
            <strong>
              {amount * batches}
              {unit}
            </strong>
            {name}
          </li>
        ))}
      </ul>
      <p>Use one 18 cm round tin per cake.</p>
    </section>
  )
}

export default function Recipe({ data }: PageProps<typeof load>) {
  return (
    <main>
      <title>Orange upside-down cake | Sundays</title>
      <header>
        <b>Sundays</b>
        <span>From the kitchen · 07</span>
      </header>
      <article>
        <div className="cover">
          <div>
            <span>Winter citrus / Baking</span>
            <h1>
              Orange
              <br />
              upside-down
              <br />
              <em>cake</em>
            </h1>
            <p>
              Thin orange wheels turn glossy and bittersweet in a layer of butter and sugar. Flip
              the cake while it’s warm to catch every drop.
            </p>
            <b>20 min prep · 35 min bake</b>
          </div>
          <img
            src="/cake.svg"
            width="650"
            height="560"
            alt="A golden cake topped with orange slices, on a green-rimmed plate over gingham."
          />
        </div>
        <div className="method">
          <aside>
            <Ingredients recipe={data} />
          </aside>
          <section>
            <h2>Method</h2>
            <ol>
              <li>
                Heat the oven to 180°C. Line the base of each tin with baking paper. For each cake
                spread 20 g of the butter and 30 g of the sugar over the paper.
              </li>
              <li>
                Wash the oranges. Cut into thin rounds, removing seeds and ends. Fit the rounds
                snugly in the bottom of each tin.
              </li>
              <li>
                Beat the remaining butter and sugar until pale. Add the eggs one by one, then fold
                in the flour. Spoon the batter evenly over the fruit.
              </li>
              <li>
                Bake for 30 to 35 minutes, until a skewer comes out clean. Rest for ten minutes. Run
                a knife around the sides and turn onto a plate.
              </li>
            </ol>
          </section>
        </div>
      </article>
    </main>
  )
}
