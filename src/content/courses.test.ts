import { describe, expect, test } from 'bun:test';
import { COURSES, courseById, recommendationsFor } from './courses';
import { chaptersOf, CURRICULUM, firstReadyChapterOf, lastChapterOf } from './curriculum';

describe('courses', () => {
  test('course ids are unique and every chapter belongs to one', () => {
    const ids = COURSES.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const entry of CURRICULUM) expect(courseById(entry.course)).toBeDefined();
  });

  test('recommendations point to real courses, never to themselves, never duplicated', () => {
    for (const course of COURSES) {
      const seen = new Set<string>();
      for (const rec of course.recommendations ?? []) {
        expect(rec.course).not.toBe(course.id);
        expect(courseById(rec.course)).toBeDefined();
        const key = `${rec.course}:${rec.trigger}`;
        expect(seen.has(key)).toBe(false);
        seen.add(key);
      }
    }
  });

  test('every course has chapters and the navigation helpers agree', () => {
    for (const course of COURSES) {
      const chapters = chaptersOf(course.id);
      expect(chapters.length).toBeGreaterThan(0);
      expect(firstReadyChapterOf(course.id)).toBe(chapters.find((c) => c.ready));
      expect(lastChapterOf(course.id)).toBe(chapters.at(-1));
    }
  });

  test('recommendations are looked up by trigger', () => {
    expect(recommendationsFor('core', 'completion').map((r) => r.course)).toEqual(['graphics']);
    expect(recommendationsFor('core', 'last-chapter').map((r) => r.course)).toEqual(['graphics']);
    expect(recommendationsFor('graphics', 'last-chapter').map((r) => r.course)).toEqual(['core']);
  });
});
