import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { Maximize2, Minimize2, Minus, X, AppWindow } from "lucide-react";

export const JANELA_NAME = "gif-janela";

type Janela = {
  id: number;
  url: string;
  titulo: string;
  x: number;
  y: number;
  w: number;
  h: number;
  max: boolean;
  min: boolean;
  z: number;
};

/** Verdadeiro quando a página está sendo exibida dentro de uma janela do app. */
export function estaEmJanela() {
  return typeof window !== "undefined" && window.name === JANELA_NAME;
}

export function JanelasManager() {
  const [janelas, setJanelas] = useState<Janela[]>([]);
  const seq = useRef(1);
  const zTop = useRef(100);

  useEffect(() => {
    if (estaEmJanela()) return;
    // Dentro da pré-visualização do editor o login não chega às janelas internas
    // (a tela fica em branco); ali os links navegam normalmente.
    if (window.parent !== window) return;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      // Controles dentro de um link podem abrir seu próprio formulário, não a ficha.
      if ((e.target as HTMLElement | null)?.closest?.("[data-sem-janela]")) return;
      const a = (e.target as HTMLElement | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download") || a.dataset["semJanela"] !== undefined) return;
      let url: URL;
      try {
        url = new URL(a.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (url.pathname === "/" || url.pathname.startsWith("/auth")) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;
      e.preventDefault();
      e.stopPropagation();
      const titulo = (a.textContent || "").trim().slice(0, 40) || url.pathname;
      const mobile = window.innerWidth < 768;
      const n = seq.current++;
      const off = ((n - 1) % 6) * 28;
      setJanelas((js) => [
        ...js,
        {
          id: n,
          url: url.pathname + url.search + url.hash,
          titulo,
          x: 40 + off,
          y: 60 + off,
          w: Math.min(1000, window.innerWidth - 80),
          h: Math.min(700, window.innerHeight - 120),
          max: mobile,
          min: false,
          z: ++zTop.current,
        },
      ]);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  const upd = (id: number, p: Partial<Janela>) =>
    setJanelas((js) => js.map((j) => (j.id === id ? { ...j, ...p } : j)));
  const focar = (id: number) => upd(id, { z: ++zTop.current, min: false });
  const fechar = (id: number) => setJanelas((js) => js.filter((j) => j.id !== id));

  const arrastar = (j: Janela, e: RPointerEvent) => {
    if (j.max || (e.target as HTMLElement).closest("button")) return;
    const sx = e.clientX - j.x;
    const sy = e.clientY - j.y;
    const move = (ev: PointerEvent) =>
      upd(j.id, { x: Math.max(0, ev.clientX - sx), y: Math.max(0, ev.clientY - sy) });
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      document.body.style.userSelect = "";
    };
    document.body.style.userSelect = "none";
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  if (janelas.length === 0) return null;
  const minimizadas = janelas.filter((j) => j.min);

  return (
    <>
      {janelas.map((j) => (
        <div
          key={j.id}
          role="dialog"
          aria-label={j.titulo}
          onPointerDownCapture={() => j.z !== zTop.current && upd(j.id, { z: ++zTop.current })}
          className="fixed flex flex-col overflow-hidden border border-slate-300 bg-white shadow-2xl"
          style={{
            zIndex: j.z,
            display: j.min ? "none" : "flex",
            ...(j.max
              ? { inset: 0, borderRadius: 0 }
              : { left: j.x, top: j.y, width: j.w, height: j.h, borderRadius: 10, resize: "both" }),
          }}
        >
          <div
            onPointerDown={(e) => arrastar(j, e)}
            onDoubleClick={() => upd(j.id, { max: !j.max })}
            className="flex shrink-0 cursor-move items-center gap-2 bg-[#0f1f3d] px-3 py-1.5 text-white"
          >
            <AppWindow size={15} className="shrink-0" />
            <span className="min-w-0 flex-1 truncate text-sm font-medium">{j.titulo}</span>
            <button type="button" aria-label="Minimizar" onClick={() => upd(j.id, { min: true })} className="rounded p-1 hover:bg-white/15">
              <Minus size={15} />
            </button>
            <button type="button" aria-label={j.max ? "Restaurar" : "Maximizar"} onClick={() => upd(j.id, { max: !j.max })} className="rounded p-1 hover:bg-white/15">
              {j.max ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            </button>
            <button type="button" aria-label="Fechar" onClick={() => fechar(j.id)} className="rounded p-1 hover:bg-red-600">
              <X size={15} />
            </button>
          </div>
          <iframe name={JANELA_NAME} title={j.titulo} src={j.url} className="w-full flex-1 border-0 bg-gray-100" />
        </div>
      ))}
      {minimizadas.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-[99999] flex gap-2 overflow-x-auto bg-[#0f1f3d]/95 px-2 py-1.5">
          {minimizadas.map((j) => (
            <div key={j.id} className="flex shrink-0 items-center rounded bg-white/10 text-white">
              <button type="button" onClick={() => focar(j.id)} className="max-w-48 truncate px-3 py-1 text-sm hover:bg-white/15">
                {j.titulo}
              </button>
              <button type="button" aria-label="Fechar" onClick={() => fechar(j.id)} className="px-1.5 py-1 hover:bg-red-600">
                <X size={13} />
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
