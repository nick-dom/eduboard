import { useEffect, useState } from "react";

export function useScreenShare() {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState("");
  useEffect(() => () => stream?.getTracks().forEach((t) => t.stop()), [stream]);
  const start = async () => {
    setError("");
    if (!navigator.mediaDevices?.getDisplayMedia) return setError("Este navegador não permite capturar a tela.");
    try {
      const s = await navigator.mediaDevices.getDisplayMedia({ video: true });
      s.getVideoTracks()[0].addEventListener("ended", () => setStream(null));
      setStream(s);
    } catch (e) {
      setError((e as DOMException).name === "NotAllowedError" ? "Captura cancelada ou permissão negada." : "Não foi possível capturar a tela.");
    }
  };
  return { stream, error, start, stop: () => setStream(null) };
}
