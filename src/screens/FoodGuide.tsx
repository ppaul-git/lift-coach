import { useState } from 'react';
import { Card, cx } from '../ui/kit';

// Simple food guidance for a lean "hard gainer": the challenge is eating
// ENOUGH, so the advice favours calorie-dense, protein-rich, easy food
// available in any German supermarket. Numbers are rough on purpose.

interface Meal { name: string; what: string; kcal: number; protein: number }

const MEALS: Record<string, Meal[]> = {
  Breakfast: [
    { name: 'Power oats', what: '100 g oats cooked in 400 ml whole milk + banana + 1 tbsp peanut butter', kcal: 850, protein: 30 },
    { name: 'Skyr bowl', what: '400 g Skyr + 60 g muesli + berries + honey', kcal: 600, protein: 50 },
    { name: 'Eggs & bread', what: '4 eggs (scrambled) + 2 slices wholegrain bread + cheese', kcal: 700, protein: 40 },
  ],
  'Lunch & dinner': [
    { name: 'Chicken rice bowl', what: '200 g chicken + 100 g rice (dry) + veg + 1 tbsp olive oil', kcal: 800, protein: 55 },
    { name: 'Pasta bolognese', what: '125 g pasta + 150 g minced beef + tomato sauce + parmesan', kcal: 950, protein: 50 },
    { name: 'Salmon & potatoes', what: '150 g salmon + 400 g potatoes + Quark-herb dip', kcal: 850, protein: 50 },
    { name: 'Chili con carne', what: 'Minced beef, kidney beans, rice: cook a big pot for 3 days', kcal: 850, protein: 45 },
  ],
  Snacks: [
    { name: 'The gainer shake', what: '500 ml whole milk + 2 bananas + 40 g oats + 2 tbsp peanut butter, blended', kcal: 950, protein: 35 },
    { name: 'Quark pot', what: '250 g Magerquark + honey + a handful of nuts', kcal: 400, protein: 35 },
    { name: 'Bread & cheese', what: '2 slices bread + cheese or ham', kcal: 400, protein: 25 },
    { name: 'Trail mix', what: '60 g nuts + dried fruit', kcal: 350, protein: 10 },
  ],
};

const BOOSTERS = [
  'Drink whole milk instead of water with meals (+130 kcal per glass)',
  '1 tbsp olive oil over rice, pasta or veg (+120 kcal, no extra fullness)',
  'Peanut butter, nuts, cheese, dried fruit: small volume, lots of calories',
  'Eat 4–5 times a day; a shake counts as a meal',
];

const EASY_ON = [
  'Huge salads or raw veg at the start of a meal: they fill you up without calories. Eat protein first.',
  'Sugary drinks and sweets as a calorie source: empty calories, and they kill your appetite for real food',
  'Alcohol: hurts recovery and sleep, and the muscle you build from training',
  'Skipping breakfast or long gaps: hard to catch up later when you\'re a light eater',
  'Daily fast food: fine sometimes, but mostly fat without much protein',
];

export function FoodGuide() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<keyof typeof MEALS | 'tips'>('Breakfast');
  return (
    <Card>
      <button className="flex w-full items-center justify-between" onClick={() => setOpen(!open)}>
        <div className="text-left">
          <div className="font-semibold">What to eat</div>
          <div className="text-xs text-muted">Meal ideas, calorie boosters, what to go easy on</div>
        </div>
        <span className="text-muted">{open ? '▴' : '▾'}</span>
      </button>
      {open && (
        <div className="mt-3">
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {[...Object.keys(MEALS), 'tips'].map((k) => (
              <button key={k} onClick={() => setTab(k as typeof tab)}
                className={cx('shrink-0 rounded-full border px-3 py-1.5 text-sm', tab === k ? 'bg-accent text-accent-ink border-accent' : 'border-line bg-surface-2')}>
                {k === 'tips' ? 'Tips' : k}
              </button>
            ))}
          </div>
          {tab !== 'tips' ? (
            <ul className="mt-3 space-y-2">
              {MEALS[tab].map((m) => (
                <li key={m.name} className="rounded-2xl bg-surface-2 p-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-medium">{m.name}</span>
                    <span className="shrink-0 text-xs text-muted">≈ {m.kcal} kcal · <b className="text-ink">{m.protein} g</b> protein</span>
                  </div>
                  <div className="mt-0.5 text-sm text-muted">{m.what}</div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-3 space-y-3 text-sm">
              <div>
                <div className="font-semibold text-accent">Easy calorie boosters</div>
                <ul className="mt-1 space-y-1">{BOOSTERS.map((b) => <li key={b} className="flex gap-2"><span className="text-accent">+</span><span>{b}</span></li>)}</ul>
              </div>
              <div>
                <div className="font-semibold text-warn">Go easy on</div>
                <ul className="mt-1 space-y-1">{EASY_ON.map((b) => <li key={b} className="flex gap-2"><span className="text-warn">–</span><span>{b}</span></li>)}</ul>
              </div>
              <p className="text-xs text-muted">Rule of thumb: a palm-sized protein portion (≈ 30–40 g) at every meal gets you to your daily protein without counting.</p>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
