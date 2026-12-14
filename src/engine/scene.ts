import type { Control, DrawArgs, G, ParamsOf, ParamValues, Scene, CameraKind } from './types';

export interface SceneSpec<C extends readonly Control<string>[]> {
  readonly id: string;
  readonly title: string;
  readonly duration: number;
  readonly camera: CameraKind;
  readonly controls?: C;
  /** Hands-on goal for a "task" checkpoint; `params` is typed from `controls`. */
  readonly task?: { readonly goal: (params: ParamsOf<C>) => boolean };
  /** `args.params` has exactly one number per declared control id, checked at compile time. */
  readonly draw: (g: G, args: DrawArgs<ParamsOf<C>>) => void;
}

function resolveParams<C extends readonly Control<string>[]>(controls: C | undefined, raw: ParamValues): ParamsOf<C> {
  const out: Record<string, number> = {};
  for (const c of controls ?? []) out[c.id] = raw[c.id] ?? c.value;
  // eslint-disable-next-line @typescript-eslint/consistent-type-assertions -- audited: keys are exactly C[number]['id']
  return out as unknown as ParamsOf<C>;
}

export function defineScene<const C extends readonly Control<string>[] = readonly []>(spec: SceneSpec<C>): Scene {
  const task = spec.task;
  return {
    id: spec.id,
    title: spec.title,
    duration: spec.duration,
    camera: spec.camera,
    controls: spec.controls ?? [],
    ...(task === undefined ? {} : { task: { goal: (raw: ParamValues) => task.goal(resolveParams(spec.controls, raw)) } }),
    draw: (g, args) => {
      spec.draw(g, { ...args, params: resolveParams(spec.controls, args.params) });
    },
  };
}

/** Slider control with its id kept as a literal type. */
export const control = <const I extends string>(
  id: I, label: string, value: number, min = -2, max = 2, step = 0.5,
): Control<I> => ({ id, label, value, min, max, step });
