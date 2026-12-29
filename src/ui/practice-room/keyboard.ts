// What practising needs from a keyboard on the screen: a Vue component with these props and events.

export interface Mark {
  /** Shown on the key: the finger. */
  text?: string;
  colour?: string;
}

export interface KeyboardProps {
  from: number;
  to: number;
  marks: ReadonlyMap<number, Mark>;
  wrong?: number | undefined;
  nameOf: (key: number) => string;
  /** The name for screen readers; tells keys of the same name apart. */
  labelOf?: (key: number) => string;
  names: boolean;
  /** Only a picture: no buttons. */
  picture?: boolean;
}

export interface KeyboardEvents {
  /** A key went down, `at` in milliseconds. */
  press: [key: number, at: number];
}
