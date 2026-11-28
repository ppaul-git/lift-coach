import { getExercise } from '../core/exercises';
import { ANIMS } from './anims';
import { ExerciseFigure } from './Figure';

/** Dev/preview page: open the app with #figures to see every animation. */
export function FigureGallery() {
  return (
    <main className="mx-auto max-w-md px-4 py-6">
      <h1 className="text-2xl font-bold">Exercise animations</h1>
      <div className="mt-4 space-y-4">
        {Object.entries(ANIMS).map(([id, anim]) => (
          <div key={id} className="rounded-3xl bg-surface border border-line p-4">
            <div className="font-semibold">{getExercise(id).name}</div>
            <ExerciseFigure anim={anim} className="mt-2" />
          </div>
        ))}
      </div>
    </main>
  );
}
