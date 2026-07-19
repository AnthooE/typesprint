"use client";

import { useEffect, useRef, useState } from "react";
import type { CharStatus } from "@/lib/typing/engine";

interface TextDisplayProps {
  text: string;
  typed: string;
  charStatuses: CharStatus[];
  disabled: boolean;
  onChangeValue: (value: string) => void;
  /** Bump this on every reset (replay or next text) to refocus the input —
   * the Rejouer/Texte suivant buttons unmount once the race goes back to
   * idle, which drops focus to <body> otherwise. */
  resetToken: number;
}

export function TextDisplay({
  text,
  typed,
  charStatuses,
  disabled,
  onChangeValue,
  resetToken,
}: TextDisplayProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [capsLockOn, setCapsLockOn] = useState(false);

  useEffect(() => {
    if (!disabled) inputRef.current?.focus();
  }, [disabled, resetToken]);

  // Typing tests only ever append/backspace at the end of the string, so we
  // pin the native cursor there to keep the append-only keystroke diffing
  // in useTypingEngine valid.
  useEffect(() => {
    inputRef.current?.setSelectionRange(typed.length, typed.length);
  }, [typed]);

  return (
    <div
      className="relative cursor-text rounded-xl border border-zinc-200 bg-white p-6 font-mono text-xl leading-relaxed tracking-wide select-none dark:border-zinc-800 dark:bg-zinc-900"
      onClick={() => inputRef.current?.focus()}
    >
      {capsLockOn && (
        <span className="absolute right-3 top-3 rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800 dark:bg-amber-900/50 dark:text-amber-300">
          Verr. Maj. activé
        </span>
      )}
      <p aria-hidden="true" className="whitespace-pre-wrap break-words">
        {text.split("").map((char, i) => {
          const status = charStatuses[i];
          const isCurrent = i === typed.length;
          return (
            <span key={i} className="relative">
              {isCurrent && (
                <span
                  className="typing-caret absolute -left-px top-0 inline-block w-0.5 bg-zinc-900 dark:bg-zinc-100"
                  style={{ height: "1.2em" }}
                />
              )}
              <span
                className={
                  status === "correct"
                    ? "text-emerald-600 dark:text-emerald-400"
                    : status === "incorrect"
                      ? "bg-red-200 text-red-700 dark:bg-red-900/50 dark:text-red-300"
                      : "text-zinc-400 dark:text-zinc-500"
                }
              >
                {char}
              </span>
            </span>
          );
        })}
        {typed.length === text.length && text.length > 0 && (
          <span
            className="typing-caret relative -left-px inline-block w-0.5 bg-zinc-900 dark:bg-zinc-100"
            style={{ height: "1.2em" }}
          />
        )}
      </p>
      <input
        ref={inputRef}
        value={typed}
        onChange={(e) => onChangeValue(e.target.value)}
        onPaste={(e) => e.preventDefault()}
        onMouseDown={(e) => {
          // Block the browser from placing the caret wherever the user
          // clicked — typing must always append at the end for the
          // append-only keystroke diffing in useTypingEngine to stay valid.
          e.preventDefault();
          e.currentTarget.focus();
        }}
        onKeyDown={(e) => {
          setCapsLockOn(e.getModifierState("CapsLock"));
          if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) {
            e.preventDefault();
          }
        }}
        onKeyUp={(e) => setCapsLockOn(e.getModifierState("CapsLock"))}
        disabled={disabled}
        autoFocus
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck={false}
        aria-label="Zone de frappe"
        className="absolute inset-0 h-full w-full cursor-text opacity-0"
      />
    </div>
  );
}
