"use client";

import { useDirection } from "@base-ui/react/direction-provider";
import {
  Toast as BaseToast,
  type ToastManagerAddOptions,
  type ToastManagerUpdateOptions,
} from "@base-ui/react/toast";
import { type ComponentPropsWithoutRef, forwardRef, type ReactNode, useMemo } from "react";
import { cx } from "../../internal/cx.ts";
import { CloseIcon } from "../../internal/icons.tsx";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { Button } from "../button/button.tsx";

const DEFAULT_LIMIT = 3;
const DEFAULT_TIMEOUT_MS = 5000;

/** Colour meaning of a toast. */
export type ToastTone = "neutral" | "success" | "warning" | "danger" | "info";

type SwipeDirection = "up" | "down" | "left" | "right";

export interface ToastProviderProps {
  /** Your app, plus a Toaster that renders the toasts. */
  children?: ReactNode;
  /**
   * Most toasts shown at once. Older ones stay queued, hidden, until there is room.
   * @default 3
   */
  limit?: number;
  /**
   * Milliseconds before a toast dismisses itself. Pass `0` to keep toasts until dismissed.
   * Individual toasts override it with `duration`.
   * @default 5000
   */
  timeout?: number;
}

/** Holds the toast queue. Place it once near the root, around everything that raises toasts. */
export function ToastProvider({
  children,
  limit = DEFAULT_LIMIT,
  timeout = DEFAULT_TIMEOUT_MS,
}: ToastProviderProps) {
  return (
    <BaseToast.Provider limit={limit} timeout={timeout}>
      {children}
    </BaseToast.Provider>
  );
}

export interface ToastActionOptions {
  /** Text of the action button, e.g. "Undo". */
  label: string;
  /** Called when the action is pressed. The toast dismisses afterwards. */
  onClick?: () => void;
}

export interface ToastOptions {
  /** Short headline. Give a title, a description, or both. */
  title?: ReactNode;
  /** Supporting detail under the title. */
  description?: ReactNode;
  /**
   * Colour meaning. `danger` also raises the toast to assertive announcement unless `priority` says otherwise.
   * @default "neutral"
   */
  tone?: ToastTone;
  /** A single follow-up action shown as a button. */
  action?: ToastActionOptions;
  /** Milliseconds before the toast dismisses itself, `0` to keep it until dismissed. Defaults to the provider's `timeout`. */
  duration?: number;
  /**
   * How screen readers announce it: `low` waits for a pause in speech, `high` interrupts. Defaults to `high` for `danger` and `low` otherwise.
   */
  priority?: "low" | "high";
  /** Stable id. Adding a toast with an id that is already showing updates it instead of stacking another. */
  id?: string;
  /** Called when the toast is dismissed, whether by the user or by its timer. */
  onClose?: () => void;
}

export interface ToastPromiseOptions<Value> {
  /** Shown while the promise is pending. Stays until it settles. */
  loading: string | ToastOptions;
  /** Shown when the promise resolves. A function receives the resolved value. */
  success: string | ToastOptions | ((value: Value) => string | ToastOptions);
  /** Shown when the promise rejects. A function receives the rejection reason. */
  error: string | ToastOptions | ((reason: unknown) => string | ToastOptions);
}

export interface UseToastReturn {
  /** Shows a toast and returns its id. */
  add: (options: ToastOptions) => string;
  /** Dismisses the toast with this id, or every toast when called without one. */
  close: (id?: string) => void;
  /** Changes a toast that is still showing. */
  update: (id: string, options: ToastOptions) => void;
  /** Shows a loading toast and turns it into a success or error toast when the promise settles. */
  promise: <Value>(promise: Promise<Value>, options: ToastPromiseOptions<Value>) => Promise<Value>;
}

function toBaseOptions(options: ToastOptions): ToastManagerAddOptions<object> {
  const { tone, action, duration, priority, ...rest } = options;
  const resolvedPriority = priority ?? (tone === "danger" ? "high" : undefined);
  return {
    ...rest,
    ...(tone !== undefined ? { type: tone } : {}),
    ...(duration !== undefined ? { timeout: duration } : {}),
    ...(resolvedPriority !== undefined ? { priority: resolvedPriority } : {}),
    ...(action !== undefined
      ? { actionProps: { children: action.label, onClick: action.onClick } }
      : {}),
  };
}

function settledState(
  tone: ToastTone,
  state: string | ToastOptions,
): ToastManagerUpdateOptions<object> {
  return toBaseOptions(typeof state === "string" ? { title: state, tone } : { tone, ...state });
}

/** Raises toasts from any component under ToastProvider. */
export function useToast(): UseToastReturn {
  const manager = BaseToast.useToastManager();
  const { add, close, update, promise } = manager;
  return useMemo<UseToastReturn>(
    () => ({
      add: (options) => add(toBaseOptions(options)),
      close: (id) => close(id),
      update: (id, options) => update(id, toBaseOptions(options)),
      promise: (pending, { loading, success, error }) =>
        promise(pending, {
          loading: settledState("neutral", loading),
          success:
            typeof success === "function"
              ? (value) => settledState("success", success(value))
              : settledState("success", success),
          error:
            typeof error === "function"
              ? (reason) => settledState("danger", error(reason))
              : settledState("danger", error),
        }),
    }),
    [add, close, update, promise],
  );
}

export interface ToasterProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Where toasts appear. `start` and `end` follow the reading direction.
   * @default "bottom-end"
   */
  position?:
    | "top-start"
    | "top-center"
    | "top-end"
    | "bottom-start"
    | "bottom-center"
    | "bottom-end";
  /**
   * Accessible name of the notifications region. Translate it with the rest of the UI.
   * @default "Notifications"
   */
  label?: string;
  /**
   * Accessible name of each toast's dismiss button. Translate it with the rest of the UI.
   * @default "Dismiss"
   */
  closeLabel?: string;
  /**
   * Element the toasts are rendered into. Pass one inside a themed subtree so toasts inherit that theme.
   * @default document.body
   */
  container?: HTMLElement | null;
}

/** The swipes that dismiss a toast: toward its nearest side edge and toward its nearest screen edge. */
function swipeDirectionsFor(position: string, rtl: boolean): SwipeDirection[] {
  const vertical = position.startsWith("top") ? "up" : "down";
  if (position.endsWith("center")) return [vertical];
  return [position.endsWith("end") !== rtl ? "right" : "left", vertical];
}

interface ToastListProps {
  closeLabel: string;
  swipeDirection: SwipeDirection[];
}

function ToastList({ closeLabel, swipeDirection }: ToastListProps) {
  const { toasts, close } = BaseToast.useToastManager();
  return toasts.map((toast) => (
    <BaseToast.Root
      key={toast.id}
      toast={toast}
      swipeDirection={swipeDirection}
      className="jp-toast"
      data-tone={toast.type ?? "neutral"}
    >
      <BaseToast.Content className="jp-toast__content">
        <div className="jp-toast__text">
          <BaseToast.Title className="jp-toast__title" />
          <BaseToast.Description className="jp-toast__description" />
          {toast.actionProps ? (
            <BaseToast.Action
              className="jp-toast__action"
              render={<Button variant="outline" tone="neutral" size="sm" />}
              onClick={() => close(toast.id)}
            />
          ) : null}
        </div>
        <BaseToast.Close className="jp-toast__close" aria-label={closeLabel}>
          <CloseIcon />
        </BaseToast.Close>
      </BaseToast.Content>
    </BaseToast.Root>
  ));
}

/** Renders the toasts raised through `useToast`. Place one inside ToastProvider. */
export const Toaster = forwardRef<HTMLDivElement, ToasterProps>(function Toaster(props, ref) {
  const {
    position = "bottom-end",
    label = "Notifications",
    closeLabel = "Dismiss",
    container,
    className,
    ...rest
  } = useDefaults("Toaster", props);
  const rtl = useDirection() === "rtl";
  return (
    <BaseToast.Portal {...(container ? { container } : {})}>
      <BaseToast.Viewport
        ref={ref}
        className={cx("jp-toaster", className)}
        data-position={position}
        aria-label={label}
        {...rest}
      >
        <ToastList closeLabel={closeLabel} swipeDirection={swipeDirectionsFor(position, rtl)} />
      </BaseToast.Viewport>
    </BaseToast.Portal>
  );
});
