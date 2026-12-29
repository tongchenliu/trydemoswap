import { game } from "./core.js";
const go = (name, L) => { const G = game(1, { g: { score: 1, cur: 1, next: 1, drops: 50, drawn: 6, high: 9, shake: 1, bird: 1, gift: 0, wildIn: 20, seed: 5, t: 1, king: 0, longest: 1 }, list: L }); const o = []; for (let i = 0; i < 420; i++) { G.step(); G.events.length = 0; if (i % 30 === 0) o.push(G.list.map((b) => Math.round(b.y) + "/" + Math.round(b.vy)).join(" ")); } console.log(name, o.join(" | ")); };
go("wedge", [[10, 60, 430, 0], [1, -10, 540, 0]]);
go("two big", [[10, 60, 430, 0], [8, -105, 462, 0]]);
go("stack", [[10, 0, 430, 0], [6, 0, 290, 0], [4, 0, 200, 0]]);

go("two big level", [[10, 62, 432, 0], [8, -95, 463, 0]]);
go("two giants", [[10, 62, 432, 0], [9, -80, 448, 0]]);
go("giant in a crowd", [[10, 60, 430, 0], [8, -105, 462, 0], [6, -60, 300, 0], [5, 130, 270, 0], [3, 30, 250, 0], [2, -168, 268, 0], [4, -150, 340, 0], [1, -10, 540, 0]]);
