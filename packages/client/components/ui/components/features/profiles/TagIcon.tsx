import { type JSX } from "solid-js";

import type { TagIconName } from "@murphy/lib/serverTag";

/**
 * Small pictures for the tags of servers. Each has a main colour, a light side
 * and a dark side, so one colour is enough to choose.
 */
const DRAWINGS: Record<TagIconName, () => JSX.Element> = {
  sword: () => (
    <>
      <path d="M20.5 2.5 19.7 8 10 17.2 6.8 14 16 4.3z" />
      <path data-light d="M20.5 2.5 16 4.3 6.8 14l1.5 1.5z" />
      <path data-dark d="m5 12.3 6.7 6.7-1.7 1.7-6.7-6.7z" />
      <path d="m6.6 16.2 1.3 1.3-3.2 3.2a1.4 1.4 0 0 1-2-2z" />
    </>
  ),
  shield: () => (
    <>
      <path d="M12 2c3 2 5.8 2.7 8.5 2.7 0 8-2.3 13.6-8.5 17.3C5.8 18.3 3.5 12.7 3.5 4.7 6.2 4.7 9 4 12 2z" />
      <path data-dark d="M12 2c3 2 5.8 2.7 8.5 2.7 0 8-2.3 13.6-8.5 17.3z" />
      <path
        data-light
        d="m12 7 1.5 3.2 3.5.4-2.6 2.4.7 3.5L12 14.7l-3.1 1.8.7-3.5L7 10.6l3.5-.4z"
      />
    </>
  ),
  crown: () => (
    <>
      <path d="m2.5 6.5 5 4L12 3l4.5 7.5 5-4L19.6 17H4.4z" />
      <path data-light d="M12 3v7.5L7.5 10.5z" />
      <path data-dark d="M4 18.2h16V21H4z" />
      <circle data-light cx="12" cy="13.8" r="1.5" />
      <circle cx="2.6" cy="5.6" r="1.5" />
      <circle cx="21.4" cy="5.6" r="1.5" />
    </>
  ),
  heart: () => (
    <>
      <path d="M12 21C5 15.8 2 12.5 2 8.3A5.3 5.3 0 0 1 12 5.7a5.3 5.3 0 0 1 10 2.6C22 12.5 19 15.8 12 21z" />
      <path
        data-dark
        d="M22 8.3C22 12.5 19 15.8 12 21c-2-1.5-3.7-2.8-5.1-4 8 .5 13-4 13.3-12.2A5.2 5.2 0 0 1 22 8.3z"
      />
      <path
        data-light
        d="M7 5.3c-1.7.2-2.8 1.5-2.7 3.2 0 .9 1.4.9 1.5 0 .1-1 .6-1.6 1.6-1.8.9-.2.6-1.5-.4-1.4z"
      />
    </>
  ),
  star: () => (
    <>
      <path d="m12 1.8 3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.7l-6.3 3.5L7 14.1 1.8 9.2l7.1-.9z" />
      <path data-dark d="m12 12 10.2-2.8-5.2 4.9 1.3 7.1L12 17.7z" />
      <path data-light d="M12 1.8V12L1.8 9.2l7.1-.9z" />
    </>
  ),
  flame: () => (
    <>
      <path d="M12.5 1.5c.4 4.5 6.8 6.5 6.8 13A7.3 7.3 0 0 1 12 22a7.3 7.3 0 0 1-7.3-7.5c0-3 1.5-4.9 2.8-6.5.2 1.5.8 2.4 1.8 3 .2-3.9 1-7 3.2-9.5z" />
      <path
        data-dark
        d="M12.5 1.5c.4 4.5 6.8 6.5 6.8 13A7.3 7.3 0 0 1 12 22c5.5-4.5 4-13 .5-20.5z"
      />
      <path
        data-light
        d="M12.2 11.5c.3 2.2 3.3 3.3 3.3 6.2A3.5 3.5 0 0 1 12 21.2a3.5 3.5 0 0 1-3.5-3.5c0-2.2 2.7-3.2 3.7-6.2z"
      />
    </>
  ),
  drop: () => (
    <>
      <path d="M12 1.8c3.6 5 7 8.7 7 12.9a7 7 0 0 1-14 0c0-4.2 3.4-7.9 7-12.9z" />
      <path
        data-dark
        d="M12 1.8c3.6 5 7 8.7 7 12.9a7 7 0 0 1-9.5 6.5c6-1.2 8.2-7.2 2.5-19.4z"
      />
      <path
        data-light
        d="M8.3 12.3c-1.3 2.4-.7 5 1.5 6.3.9.5 1.5-.5.8-1.1-1.4-1.2-1.8-2.7-1-4.6.4-1-.8-1.5-1.3-.6z"
      />
    </>
  ),
  leaf: () => (
    <>
      <path d="M21.5 2.5c.6 9.5-2.7 16.5-10 16.8-5 .2-8.3-3.3-7.6-7.8C4.9 5 12.5 3.5 21.5 2.5z" />
      <path
        data-dark
        d="M21.5 2.5c.6 9.5-2.7 16.5-10 16.8-2 .1-3.8-.5-5.1-1.5z"
      />
      <path
        data-light
        d="M17 7C11 9.5 6 14.5 2.5 21.2c-.4.8.8 1.4 1.3.6C7.5 15.5 12 11 17.5 7.8c.5-.3 0-1-.5-.8z"
      />
    </>
  ),
  bolt: () => (
    <>
      <path d="M14.5 1.5 4 13.5h6.5L8.5 22.5 20 9.5h-7z" />
      <path data-light d="M14.5 1.5 4 13.5h3.5z" />
      <path data-dark d="M20 9.5 8.5 22.5l1.2-5.3L16 9.5z" />
    </>
  ),
  moon: () => (
    <>
      <path d="M14.8 2A10.3 10.3 0 1 0 22 15.2 8.7 8.7 0 0 1 14.8 2z" />
      <path
        data-dark
        d="M22 15.2A10.3 10.3 0 0 1 4.3 18.5 12 12 0 0 0 16 14.7a8.7 8.7 0 0 0 6 .5z"
      />
      <circle data-light cx="7.5" cy="10" r="1.5" />
      <circle data-light cx="10.5" cy="15.5" r="1.1" />
      <path
        data-light
        d="m19 3 .7 1.8 1.8.7-1.8.7L19 8l-.7-1.8-1.8-.7 1.8-.7z"
      />
    </>
  ),
  sun: () => (
    <>
      <path d="m12 1 2 4 4-2-.3 4.5 4.3.5-3 3.7L22 15l-4.3.8L18 20.5l-4-2L12 23l-2-4.5-4 2 .3-4.7L2 15l3-3.3L2 8l4.3-.5L6 3l4 2z" />
      <circle data-light cx="12" cy="12" r="5" />
      <path data-dark d="M16.3 9.5A5 5 0 0 1 9.5 16.3a5.5 5.5 0 0 0 6.8-6.8z" />
    </>
  ),
  skull: () => (
    <>
      <path d="M12 2c5.5 0 9.3 3.7 9.3 8.7 0 3-1.3 5.1-3.3 6.5V21H6v-3.8c-2-1.4-3.3-3.5-3.3-6.5C2.7 5.7 6.5 2 12 2z" />
      <path
        data-light
        d="M9.5 4C6.7 4.7 5 6.7 4.8 9.5c-.1 1 1.3 1 1.4 0 .3-2.1 1.5-3.5 3.7-4.1 1-.3.6-1.6-.4-1.4z"
      />
      <circle data-dark cx="8.2" cy="11.7" r="2.3" />
      <circle data-dark cx="15.8" cy="11.7" r="2.3" />
      <path
        data-dark
        d="m12 14 1.3 2.3h-2.6zM9 18h1.2v3H9zM13.8 18H15v3h-1.2z"
      />
    </>
  ),
  ghost: () => (
    <>
      <path d="M12 2a8 8 0 0 1 8 8v12l-2.7-2-2.6 2-2.7-2-2.7 2-2.6-2L4 22V10a8 8 0 0 1 8-8z" />
      <path
        data-dark
        d="M14 2.3A8 8 0 0 1 20 10v12l-2.7-2-1.5 1.1C17.5 14 17 7 14 2.3z"
      />
      <ellipse data-hole cx="9" cy="10.5" rx="1.6" ry="2.2" />
      <ellipse data-hole cx="14.8" cy="10.5" rx="1.6" ry="2.2" />
      <circle data-light cx="9.5" cy="9.7" r=".6" />
      <circle data-light cx="15.3" cy="9.7" r=".6" />
    </>
  ),
  paw: () => (
    <>
      <path d="M12 11.5c3.5 0 6.5 3.3 6.5 6.3 0 2.3-1.7 3.4-3.5 3.2-1.2-.1-1.8-.5-3-.5s-1.8.4-3 .5c-1.8.2-3.5-.9-3.5-3.2 0-3 3-6.3 6.5-6.3z" />
      <ellipse cx="4" cy="11" rx="2.2" ry="2.9" />
      <ellipse cx="20" cy="11" rx="2.2" ry="2.9" />
      <ellipse data-light cx="8.7" cy="5.8" rx="2.3" ry="3.2" />
      <ellipse data-light cx="15.3" cy="5.8" rx="2.3" ry="3.2" />
      <path
        data-dark
        d="M18.5 17.8c0 2.3-1.7 3.4-3.5 3.2-1.2-.1-1.8-.5-3-.5s-1.8.4-3 .5c5 .2 7.5-2.5 7.2-6.3 1.4 1 2.3 2 2.3 3.1z"
      />
    </>
  ),
  gem: () => (
    <>
      <path d="M6.5 3h11L22 9 12 21.5 2 9z" />
      <path data-light d="M6.5 3 8 9H2zM12 3l4 6H8z" />
      <path data-dark d="M16 9h6L12 21.5z" />
    </>
  ),
  rocket: () => (
    <>
      <path data-dark d="M6.5 11.5 2.5 13l2 2.5zM12.5 17.5 11 21.5 8.5 19.5z" />
      <path d="M21.5 2.5c.5 6-2 11-8.5 15.5L6 11C10.5 4.5 15.5 2 21.5 2.5z" />
      <path data-light d="M21.5 2.5C15.5 2 10.5 4.5 6 11l2 2z" />
      <circle data-hole cx="15" cy="9" r="2.2" />
      <path
        data-light
        d="M6.3 14.5c-2.3.8-3.5 3.5-3.8 7.2 3.7-.3 6.4-1.5 7.2-3.8z"
      />
    </>
  ),
  mushroom: () => (
    <>
      <path
        data-light
        d="M8.5 12h7l1 7.3c.2 1.6-1 2.7-2.5 2.7h-4c-1.5 0-2.7-1.1-2.5-2.7z"
      />
      <path d="M12 2c6 0 10 4 10 8.7 0 1.7-1 2.8-2.7 2.8H4.7C3 13.5 2 12.4 2 10.7 2 6 6 2 12 2z" />
      <path
        data-dark
        d="M16.5 3c3.5 1.4 5.5 4.4 5.5 7.7 0 1.7-1 2.8-2.7 2.8H9.5C17 13 19 8 16.5 3z"
      />
      <circle data-light cx="8" cy="7.5" r="1.9" />
      <circle data-light cx="14" cy="5.5" r="1.4" />
      <circle data-light cx="16.8" cy="10" r="1.6" />
    </>
  ),
  note: () => (
    <>
      <path d="M8 4.5 20.5 2v3.5L8 8z" />
      <path data-dark d="M18 2.5 20.5 2v15H18zM8 7.5V19H5.5V4.9L8 4.5z" />
      <ellipse cx="5" cy="19" rx="3.5" ry="2.8" />
      <ellipse cx="17.3" cy="17" rx="3.5" ry="2.8" />
      <ellipse data-light cx="4.3" cy="18.2" rx="1.5" ry="1" />
      <ellipse data-light cx="16.5" cy="16.2" rx="1.5" ry="1" />
    </>
  ),
  gamepad: () => (
    <>
      <path d="M7 5.5h10c3 0 4.5 2.5 5.2 8.5.4 3.3-.7 5-2.7 5-2.3 0-3-3.5-4.5-3.5H9C7.5 15.5 6.8 19 4.5 19c-2 0-3.1-1.7-2.7-5C2.5 8 4 5.5 7 5.5z" />
      <path data-light d="M7 8.2h1.8V10h1.8v1.8H8.8v1.8H7v-1.8H5.2V10H7z" />
      <circle data-dark cx="15" cy="12.3" r="1.3" />
      <circle data-light cx="17.7" cy="9.5" r="1.3" />
    </>
  ),
  snowflake: () => (
    <>
      <g data-stroke>
        <path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17" />
        <path
          data-light
          d="m9.5 3.8 2.5 2.5 2.5-2.5M9.5 20.2l2.5-2.5 2.5 2.5M3.5 10.5l3.4-1-1-3.4M20.5 13.5l-3.4 1 1 3.4M18.1 6.1l-1 3.4 3.4 1M5.9 17.9l1-3.4-3.4-1"
        />
      </g>
    </>
  ),
};

export function TagIcon(props: {
  name: TagIconName;
  colour: string;
  size?: number;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={props.size ?? 13}
      height={props.size ?? 13}
      aria-hidden="true"
      class="tag-icon"
      style={{ "--tag": props.colour }}
    >
      {DRAWINGS[props.name]?.()}
    </svg>
  );
}
