# CSS modules

**Goal:** the styles of a component affect only that component. The app looks exactly the same. Nothing changes in Figma.

**Why:** class names are shared by the whole app, so one stylesheet can change another component, and where two set the same thing, the one loaded last wins.

## Approaches

- **A module for each component, and shared classes in one shared module (chosen).**
- **Rename the files and keep every class global.** Quicker, but keeps the problem.
- **Turn the shared classes into components.** Tidy, but each needs a design in Figma, and the redesign may change them.

## Rules

- `X.css` becomes `X.module.css`, with short names in camel case: `.slider-row__heading` is `styles.heading`, and the outermost element is named after what it is.
- A component that another one restyles takes a `className`. The parent writes the rule inside a class of its own (`.parent .child`), so it wins whatever the load order.
- A component never imports the stylesheet of another one.
- What the reader, the preview and the editor share is in `src/app/components/score/score.module.css`.
- A step in the menu is a component of its own, `WorkflowStep`, as it already was in Figma.
- `src/design-system/shared.module.css` has the classes many components use, such as `panel`, `columns`, `actions`, `eyebrow`, `tile` and `visuallyHidden`. `base.css` keeps only plain elements.
- Code finds elements by `data-` attributes, and tests by role, text or test ID, never by class name.
- `cx(...)` in `src/shared` joins class names.

## Checks

- A unit test fails when a component uses a class that its module doesn't have, when a module has a class nothing uses, and when a stylesheet other than the tokens and `base.css` is not a module.
- Pictures of every story and screen, before and after, on a phone, a tablet and a computer, and in high-contrast mode, must be the same to the pixel. The exceptions are stories that looked different from the app before, because they lacked styles from other components: the control panels, the audio exports, the crash page and the editor.

## Steps

1. Take the pictures of `main`.
2. Add `cx`, the shared module and the unit test.
3. Convert the design system, then `src/app`.
4. Replace class names in the tests.
5. Compare the pictures, run all the checks, and have the branch reviewed.
