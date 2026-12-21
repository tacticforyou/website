export function TacticMark({ className }: { className: string }) {
  return (
    <span className={"studio-art " + className} aria-hidden="true">
      <svg
        className="absolute inset-0 size-full"
        viewBox="0 0 120 162.369"
        fill="none"
      >
        <use href="/images/landing/symbol.svg#tactic" />
      </svg>
    </span>
  );
}
