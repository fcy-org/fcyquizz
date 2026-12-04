"use client";

import QuizButton from "../QuizButton";
import Logo from "../Logo";
import { ORIGINAL_COPY, type WelcomeCopy } from "@/lib/welcome-variants";
import { Fragment, type ReactNode } from "react";

interface Props {
  onStart: () => void;
  copy?: WelcomeCopy;
}

/** Envolve a primeira ocorrência de cada trecho de `parts` em `text` com `wrap`, na ordem. */
function emphasize(text: string, parts: string | string[] | undefined, wrap: (s: string) => ReactNode): ReactNode {
  const list = parts === undefined ? [] : Array.isArray(parts) ? parts : [parts];
  const out: ReactNode[] = [];
  let rest = text;
  list.forEach((part, k) => {
    const i = rest.indexOf(part);
    if (!part || i < 0) return;
    out.push(rest.slice(0, i), <Fragment key={k}>{wrap(part)}</Fragment>);
    rest = rest.slice(i + part.length);
  });
  out.push(rest);
  return out;
}

export default function Screen0Welcome({ onStart, copy = ORIGINAL_COPY }: Props) {
  // Headlines longas ficam um pouco menores para não empurrar o CTA para fora da tela.
  const longHeadline = copy.headline.length > 150;
  return (
    <div className="flex flex-col flex-1 pb-8 px-5 md:px-8 relative overflow-hidden min-h-svh lg:min-h-0">
      <div
        className="relative z-10 -mx-5 md:-mx-8 py-3 px-5 text-center text-xs md:text-sm font-bold tracking-wider"
        style={{ backgroundColor: '#B91C1C', color: '#FFFFFF' }}
      >
        {copy.strip}
        {copy.stripHighlight && (
          <>
            {" "}
            <span
              className="inline-block px-1.5 rounded-sm"
              style={{ backgroundColor: "#FFFFFF", color: "#B91C1C" }}
            >
              {copy.stripHighlight}
            </span>
          </>
        )}
      </div>
      {/* Background elements */}
      <div
        className="absolute top-0 right-0 w-64 h-64 rounded-full blur-3xl opacity-10 pointer-events-none"
        style={{
          background: "var(--color-accent)",
          transform: "translate(30%, -30%)",
        }}
      />
      <div
        className="absolute bottom-0 left-0 w-48 h-48 rounded-full blur-3xl opacity-8 pointer-events-none"
        style={{
          background: "var(--color-accent)",
          transform: "translate(-40%, 40%)",
        }}
      />

      {/* Logo */}
      <div className="flex justify-center mb-auto pt-8">
        <Logo size="md" width={88} />
      </div>

      {/* Main content */}
      <div className="flex flex-col items-center text-center gap-6 py-8 my-auto">
        {/* Badge */}
        <div
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase"
          style={{
            backgroundColor: "var(--color-accent-dim)",
            color: "var(--color-accent)",
            border: "1px solid rgba(197,255,77,0.25)",
          }}
        >
          {copy.badge}
        </div>

        <h1
          className={`${longHeadline ? "text-2xl md:text-3xl" : "text-3xl"} font-bold leading-tight tracking-tight`}
          style={{ color: "var(--color-text)" }}
        >
          {emphasize(copy.headline, copy.headlineHighlights, (s) => (
            <span
              className="px-2 rounded-lg [box-decoration-break:clone] [-webkit-box-decoration-break:clone]"
              style={{ backgroundColor: "var(--color-accent)", color: "#000000" }}
            >
              {s}
            </span>
          ))}
        </h1>

        <p
          className={`text-base leading-relaxed tracking-tight ${copy.subheadline.length > 120 ? "max-w-lg" : "max-w-sm"}`}
          style={{ color: "#D2D2D2" }}
        >
          {emphasize(copy.subheadline, copy.subheadlineBold, (s) => (
            <strong className="font-bold text-white">{s}</strong>
          ))}
        </p>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 w-full max-w-xs md:max-w-none">
          {copy.bullets.map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex items-center gap-3 px-4 py-3 rounded-xl"
              style={{
                backgroundColor: "var(--color-surface)",
                border: "1px solid var(--color-border)",
              }}
            >
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{ backgroundColor: "var(--color-accent-dim)" }}
              >
                <Icon size={15} style={{ color: "var(--color-accent)" }} />
              </div>
              <span
                className="text-sm font-medium text-left"
                style={{ color: "var(--color-text)" }}
              >
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="pt-6">
        <QuizButton onClick={onStart}>{copy.cta}</QuizButton>
        <p
          className="text-center text-xs mt-3"
          style={{ color: "var(--color-text-muted)" }}
        >
          {copy.footer}
        </p>
      </div>
    </div>
  );
}
