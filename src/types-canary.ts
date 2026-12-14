/**
 * Fails `tsc` loudly if Solid's types silently degrade to `any` (the usual reason TypeScript stays quiet
 * about mistakes such as calling a plain `<For>` item as a function). If this file errors, fix the
 * environment first: reinstall, check `jsxImportSource`, and make the editor use the workspace TypeScript.
 */
import { createSignal, For, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';

type IsAny<T> = 0 extends 1 & T ? true : false;
/** Compile error unless `T` is `false`, i.e. unless the checked type is NOT `any`. */
type NotAny<T extends false> = T;

export type SolidTypesAreReal = [
  NotAny<IsAny<typeof createSignal>>,
  NotAny<IsAny<typeof For>>,
  NotAny<IsAny<typeof Show>>,
  NotAny<IsAny<JSX.Element>>,
  NotAny<IsAny<JSX.IntrinsicElements['div']>>,
];
