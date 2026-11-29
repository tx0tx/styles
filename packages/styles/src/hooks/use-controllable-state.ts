import { useCallback, useRef, useState } from "react";

export interface UseControllableStateOptions<Value> {
  /** Controlled value. When defined, the hook mirrors it and never keeps its own. */
  value?: Value | undefined;
  /** Initial value when uncontrolled. */
  defaultValue: Value;
  /** Called with the next value whenever it is set, in both modes. */
  onChange?: ((next: Value) => void) | undefined;
}

export type SetControllableState<Value> = (next: Value | ((previous: Value) => Value)) => void;

/**
 * Lets a component work controlled or uncontrolled: returns the current value and a setter
 * that updates internal state only when the caller has not supplied `value`.
 */
export function useControllableState<Value>({
  value,
  defaultValue,
  onChange,
}: UseControllableStateOptions<Value>): [Value, SetControllableState<Value>] {
  const [internal, setInternal] = useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? value : internal;
  const currentRef = useRef(current);
  currentRef.current = current;

  const setValue = useCallback<SetControllableState<Value>>(
    (next) => {
      const resolved =
        typeof next === "function"
          ? (next as (previous: Value) => Value)(currentRef.current)
          : next;
      if (!controlled) setInternal(resolved);
      onChange?.(resolved);
    },
    [controlled, onChange],
  );

  return [current, setValue];
}
