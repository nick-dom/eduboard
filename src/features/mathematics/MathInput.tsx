import { useEffect, useRef } from "react";

export function MathInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const box = useRef<HTMLSpanElement>(null);
  const latest = useRef(onChange);
  latest.current = onChange;
  useEffect(() => {
    let field: HTMLElement | undefined, gone = false;
    void import("mathlive").then(({ MathfieldElement }) => {
      if (gone) return;
      MathfieldElement.fontsDirectory = "/mathfonts";
      MathfieldElement.soundsDirectory = null;
      const mf = new MathfieldElement();
      mf.value = value;
      mf.setAttribute("aria-label", "Editor de equação");
      mf.addEventListener("input", () => latest.current(mf.value));
      box.current?.append((field = mf));
    });
    return () => { gone = true; field?.remove(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <span ref={box} className="min-w-64 rounded border border-line bg-white text-slate-900" />;
}
