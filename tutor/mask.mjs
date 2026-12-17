export function mask(s){
 return s.normalize('NFKC').replace(/[\u200b-\u200f\ufeff]/gu,'')
 .replace(/[\w.+%-]+@[\w.-]+\.[\w-]+/gi,'[信箱]')
 .replace(/(?:bearer\s+|(?:api[ _-]?key|(?:access[ _-]?)?token|密鑰|金鑰)["']?\s*(?:是|為|[:=])?\s*["']*)(?:[\w./+:=-]{6,})|(?:sk-|gh[pousr]_|github_pat_|xox[baprs]-|AIza|eyJ)[\w./+=-]{6,}|\d{6,}:[\w-]{10,}|[a-zA-Z0-9_-]{32,}/gi,'[憑證]')
 .replace(/(?:\+?\d[\s().-]*){7,15}\d/g,'[電話]');
}
