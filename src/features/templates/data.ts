import type { El } from "@/features/canvas/model";

type T = El["type"];
const el = (type: T, x: number, y: number, p: Partial<El> = {}): El => ({ id: "", type, x, y, w: 0, h: 0, points: [], color: "#1E293B", size: 3, text: "", rotation: 0, scaleX: 1, scaleY: 1, ...p });
const text = (x: number, y: number, s: string, size = 3) => el("text", x, y, { text: s, size });
const box = (x: number, y: number, w: number, h: number, color = "#2563EB") => el("rect", x, y, { w, h, color });
const oval = (x: number, y: number, w: number, h: number, color = "#2563EB") => el("ellipse", x, y, { w, h, color });

export interface Template { id: string; title: string; subject: string; level: string; description: string; pages: El[][] }

export const templates: Template[] = [
  { id: "fracoes", title: "Frações", subject: "Matemática", level: "Fundamental", description: "Parte e todo com uma barra, e um exercício.", pages: [
    [text(0, 0, "O que é uma fração?", 7), ...[0, 1, 2, 3].map((i) => box(i * 110, 80, 110, 90)), text(30, 115, "1/4", 5), el("equation", 0, 220, { text: "\\frac{1}{4}+\\frac{2}{4}=\\frac{3}{4}", size: 8 })],
    [text(0, 0, "Sua vez", 7), el("equation", 0, 80, { text: "\\frac{2}{5}+\\frac{1}{5}=\\square", size: 8 })] ] },
  { id: "plano", title: "Plano cartesiano", subject: "Matemática", level: "Fundamental e médio", description: "Gráfico editável de uma função afim.", pages: [
    [text(0, 0, "Função afim", 7), el("graph", 0, 70, { text: "2*x+1", w: 320, h: 320, range: 10 }), text(350, 100, "Onde a reta corta o eixo y?")] ] },
  { id: "equacoes", title: "Equações do 1º grau", subject: "Matemática", level: "Fundamental", description: "Resolução passo a passo.", pages: [
    [text(0, 0, "Resolvendo equações", 7), ...["2x+3=11", "2x=8", "x=4"].map((s, i) => el("equation", 0, 80 + i * 70, { text: s, size: 8 }))] ] },
  { id: "tempo", title: "Linha do tempo", subject: "História", level: "Fundamental", description: "Marcos da história do Brasil.", pages: [
    [text(0, 0, "Brasil: alguns marcos", 7), el("arrow", 0, 160, { w: 640, h: 0 }), ...[["1500", "Chegada dos\nportugueses"], ["1822", "Independência"], ["1888", "Abolição"], ["1889", "República"]].flatMap(([y, s], i) => [oval(40 + i * 160, 150, 20, 20), text(30 + i * 160, 110, y), text(10 + i * 160, 190, s, 1)])] ] },
  { id: "celula", title: "Células", subject: "Ciências", level: "Fundamental", description: "Esquema de uma célula animal.", pages: [
    [text(0, 0, "Célula animal", 7), oval(0, 80, 420, 280), oval(150, 170, 120, 100, "#9333EA"), text(180, 210, "Núcleo"), oval(60, 140, 70, 35, "#DC2626"), text(40, 180, "Mitocôndria", 1), text(440, 100, "Membrana"), el("arrow", 435, 112, { w: -55, h: 25 }), text(440, 260, "Citoplasma")] ] },
  { id: "solar", title: "Sistema solar", subject: "Ciências", level: "Fundamental", description: "Os oito planetas em ordem (fora de escala).", pages: [
    [text(0, 0, "Sistema solar (fora de escala)", 7), oval(0, 110, 90, 90, "#D97706"), ...["Mercúrio", "Vênus", "Terra", "Marte", "Júpiter", "Saturno", "Urano", "Netuno"].flatMap((n, i) => [oval(120 + i * 80, 140, 30, 30), text(112 + i * 80, i % 2 ? 100 : 190, n, 1)])] ] },
  { id: "porcentagem", title: "Porcentagem", subject: "Matemática", level: "Fundamental", description: "Desconto e aumento com exemplo resolvido.", pages: [
    [text(0, 0, "Porcentagem", 7), text(0, 80, "Produto de R$ 200 com 10% de desconto:"), text(0, 130, "Desconto = 200 × 0,10 = 20"), text(0, 180, "Preço final = 200 − 20 = R$ 180"), box(0, 240, 420, 70)] ] },
  { id: "geometria", title: "Construções geométricas", subject: "Matemática", level: "Fundamental e médio", description: "Pontos, circunferência, ângulo e retas editáveis.", pages: [
    [text(0, 0, "Elementos geométricos", 7), el("point", 50, 100, { text: "A" }), el("point", 300, 100, { text: "B" }), el("line", 50, 100, { w: 250, h: 0 }), el("circle", 400, 80, { w: 180, h: 180 }), el("angle", 80, 220, { range: 60 }), el("parallel", 300, 260, { w: 240, h: 0 }) ] ] },
  { id: "portugues", title: "Interpretação de texto", subject: "Português", level: "Fundamental", description: "Texto, pergunta e espaço para respostas.", pages: [
    [text(0, 0, "Leitura e interpretação", 7), el("note", 0, 80, { text: "Escreva aqui um curto texto para leitura.", w: 620, h: 150 }), text(0, 260, "1. Qual é a ideia principal do texto?"), el("note", 0, 300, { text: "Resposta:", w: 620, h: 120, fill: "#FFFFFF" }) ] ] },
  { id: "fisica", title: "Movimento e gráficos", subject: "Física", level: "Ensino médio", description: "Grandezas, função e gráfico de posição.", pages: [
    [text(0, 0, "Movimento uniforme", 7), text(0, 80, "Posição em função do tempo: S = S₀ + v·t"), el("graph", 0, 140, { text: "2*x+1", w: 300, h: 300, range: 10 }), text(350, 170, "Interprete o coeficiente angular.") ] ] },
  { id: "quimica", title: "Tabela e propriedade", subject: "Química", level: "Ensino médio", description: "Organize elementos e observe propriedades.", pages: [
    [text(0, 0, "Elementos químicos", 7), el("table", 0, 80, { text: "Elemento | Símbolo | Família\nHidrogênio | H | 1A\nOxigênio | O | 6A\nCarbono | C | 4A", w: 520, h: 180 }), el("note", 0, 300, { text: "Observe e compare as propriedades.", w: 520, h: 100 }) ] ] },
  { id: "biologia", title: "Fotossíntese", subject: "Biologia", level: "Fundamental", description: "Esquema editável dos componentes do processo.", pages: [
    [text(0, 0, "Fotossíntese", 7), oval(80, 100, 180, 120, "#16A34A"), text(120, 145, "Cloroplasto"), el("arrow", 280, 160, { w: 100, h: 0 }), oval(400, 100, 180, 120, "#2563EB"), text(440, 145, "Glicose"), text(80, 280, "Luz + água + CO₂ → glucose + oxigênio") ] ] },
  { id: "geografia", title: "Formas de relevo", subject: "Geografia", level: "Fundamental", description: "Representação visual de montanhas e vales.", pages: [
    [text(0, 0, "Formas de relevo", 7), el("triangle", 80, 100, { w: 220, h: 160, color: "#64748B" }), el("triangle", 360, 140, { w: 160, h: 120, color: "#64748B" }), el("line", 0, 280, { w: 600, h: 0, color: "#2563EB" }), text(80, 310, "Montanha"), text(360, 310, "Colina") ] ] },
  { id: "ingles", title: "Verbos e frases", subject: "Inglês", level: "Fundamental", description: "Tabela de verbos e exemplo de frase.", pages: [
    [text(0, 0, "Daily routine", 7), el("table", 0, 80, { text: "Português | Inglês\nwake up | acordar\nstudy | estudar\nplay | brincar", w: 500, h: 150 }), el("note", 0, 270, { text: "I study every day.", w: 500, h: 100, fill: "#DBEAFE" }) ] ] },
  { id: "infantil", title: "Cores e formas", subject: "Educação infantil", level: "Infantil", description: "Atividade visual com formas e cores.", pages: [
    [text(0, 0, "Descubra as formas!", 7), box(30, 100, 100, 100, "#DC2626"), oval(180, 100, 100, 100, "#2563EB"), el("triangle", 330, 100, { w: 100, h: 100, color: "#16A34A" }), text(30, 250, "Circule os objetos iguais.") ] ] },
];
