export type JayAnimationState = 'idle' | 'walk' | 'curious' | 'pointing' | 'wave' | 'celebrate'
export type JayFacing = 'left' | 'right'

export interface JayChapter {
  /** Stable story id, independent of the page section ids. */
  id: string
  /** Two-digit chapter number shown in the guide. */
  number: string
  title: string
  /** Short label used by compact views. */
  eyebrow: string
  /** Page sections that belong to this chapter, in document order. */
  sectionIds: string[]
  /** First section of the chapter; milestone links scroll here. */
  primarySectionId: string
  dialogue: string
  /** Short non-looping reactions Jay plays when arriving at this chapter. */
  arrivalStates: JayAnimationState[]
  /** Short label for the milestone rail. */
  milestoneLabel: string
}

/**
 * Jay's five-chapter tour.
 *
 * The existing page order is Hero -> About -> Focus -> Experience -> Projects ->
 * Skills -> Approach -> Education -> Contact. Chapters follow that order so Jay
 * always moves forward or backward with the page:
 *   01 Hero
 *   02 About, Focus, Experience
 *   03 Projects
 *   04 Skills, Approach, Education
 *   05 Contact
 * Projects is Chapter 03 and Contact is Chapter 05, as specified in the brief.
 * Every section id is owned by exactly one chapter.
 */
export const jayChapters: JayChapter[] = [
  {
    id: 'beginning',
    number: '01',
    title: 'A Curious Beginning',
    eyebrow: 'BEGINNING',
    sectionIds: ['top'],
    primarySectionId: 'top',
    dialogue: "Hey! I'm Jay. Let's explore the person behind this engineering workspace.",
    arrivalStates: ['wave'],
    milestoneLabel: 'Curious Beginning',
  },
  {
    id: 'tools',
    number: '02',
    title: 'Learning the Tools',
    eyebrow: 'TOOLS',
    sectionIds: ['about', 'focus', 'experience'],
    primarySectionId: 'about',
    dialogue: "Python, databases, APIs... looks like there's a lot to explore here!",
    arrivalStates: ['curious'],
    milestoneLabel: 'Learning the Tools',
  },
  {
    id: 'building',
    number: '03',
    title: 'From Ideas to Engineering',
    eyebrow: 'PROJECTS',
    sectionIds: ['projects'],
    primarySectionId: 'projects',
    dialogue: "This is where the interesting stuff happens. Let's see how these systems were built!",
    arrivalStates: ['pointing'],
    milestoneLabel: 'Ideas to Engineering',
  },
  {
    id: 'journey',
    number: '04',
    title: 'The Journey So Far',
    eyebrow: 'JOURNEY',
    sectionIds: ['skills', 'approach', 'education'],
    primarySectionId: 'skills',
    dialogue: 'Every project adds another piece to the journey.',
    arrivalStates: ['curious'],
    milestoneLabel: 'The Journey So Far',
  },
  {
    id: 'next',
    number: '05',
    title: "What's Next?",
    eyebrow: 'NEXT',
    sectionIds: ['contact'],
    primarySectionId: 'contact',
    dialogue: "You've reached the end of this tour. Maybe our next project starts here?",
    arrivalStates: ['celebrate', 'wave'],
    milestoneLabel: "What's Next?",
  },
]

/** Accessible character descriptions; one per animation state. */
export const jayStateLabels: Record<JayAnimationState, string> = {
  idle: 'Jay, a pixel-art engineering guide, standing by',
  walk: 'Jay walking to the next chapter',
  curious: 'Jay looking around curiously',
  pointing: 'Jay pointing toward the project details',
  wave: 'Jay waving hello',
  celebrate: 'Jay celebrating the end of the tour',
}

/** Short animation durations in milliseconds (also used by the composable). */
export const jayStateDurations: Record<JayAnimationState, number> = {
  idle: 2200,
  walk: 560,
  curious: 720,
  pointing: 820,
  wave: 920,
  celebrate: 1080,
}

/** Find the chapter that owns a page section. */
export function chapterIndexForSection(sectionId: string): number {
  return jayChapters.findIndex((chapter) => chapter.sectionIds.includes(sectionId))
}
