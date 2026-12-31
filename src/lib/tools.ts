export type ToolResult = {
  text: string;
  action?: { label: string; href: string };
};

function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return "that does not compute";
  if (Number.isInteger(value)) return String(value);
  return String(parseFloat(value.toPrecision(6)));
}

type Token =
  | { kind: "number"; value: number; raw: string }
  | { kind: "op"; value: string };

function tokenizeExpression(input: string): Token[] | null {
  const tokens: Token[] = [];
  let i = 0;
  while (i < input.length) {
    const char = input[i];
    if (/\s/.test(char)) {
      i += 1;
      continue;
    }
    if (/[0-9.]/.test(char)) {
      let text = "";
      while (i < input.length && /[0-9.]/.test(input[i])) {
        text += input[i];
        i += 1;
      }
      const value = Number(text);
      if (!Number.isFinite(value)) return null;
      tokens.push({ kind: "number", value, raw: text });
      continue;
    }
    if ("+-*/%^()".includes(char)) {
      tokens.push({ kind: "op", value: char });
      i += 1;
      continue;
    }
    return null;
  }
  return tokens.length > 0 && tokens.length <= 200 ? tokens : null;
}

const MAX_DEPTH = 50;
const MAX_POWER_EXPONENT = 1000;
const MAX_RESULT_DIGITS = 100;

function evaluateExactIntegerArithmetic(tokens: Token[]): bigint | null {
  let pos = 0;

  function peekOp(...values: string[]): boolean {
    const token = tokens[pos];
    return token?.kind === "op" && values.includes(token.value);
  }

  function parseAtom(depth: number): bigint | null {
    if (depth > MAX_DEPTH) return null;
    const token = tokens[pos];
    if (!token) return null;
    if (token.kind === "number") {
      if (!/^\d+$/.test(token.raw)) return null;
      pos += 1;
      try {
        return BigInt(token.raw);
      } catch {
        return null;
      }
    }
    if (token.kind === "op" && token.value === "-") {
      pos += 1;
      const value = parseAtom(depth + 1);
      return value === null ? null : -value;
    }
    if (token.kind === "op" && token.value === "+") {
      pos += 1;
      return parseAtom(depth + 1);
    }
    if (token.kind === "op" && token.value === "(") {
      pos += 1;
      const value = parseExpr(depth + 1);
      if (value === null || !peekOp(")")) return null;
      pos += 1;
      return value;
    }
    return null;
  }

  function parsePower(depth: number): bigint | null {
    const base = parseAtom(depth);
    if (base === null) return null;
    if (peekOp("^")) {
      pos += 1;
      const exponent = parsePower(depth + 1);
      if (exponent === null || exponent < 0 || exponent > MAX_POWER_EXPONENT) return null;
      if (exponent > 0 && base !== BigInt(0) && base !== BigInt(1) && base !== BigInt(-1)) {
        if (Number(exponent) * base.toString().length > MAX_RESULT_DIGITS) return null;
      }
      return base ** exponent;
    }
    return base;
  }

  function parseTerm(depth: number): bigint | null {
    let value = parsePower(depth);
    if (value === null) return null;
    while (peekOp("*", "%")) {
      const operator = tokens[pos].kind === "op" ? tokens[pos].value : "";
      pos += 1;
      const rhs = parsePower(depth + 1);
      if (rhs === null) return null;
      if (operator === "*") value *= rhs;
      else {
        if (rhs === BigInt(0)) return null;
        value %= rhs;
      }
    }
    return value;
  }

  function parseExpr(depth: number): bigint | null {
    let value = parseTerm(depth);
    if (value === null) return null;
    while (peekOp("+", "-")) {
      const operator = tokens[pos].kind === "op" ? tokens[pos].value : "";
      pos += 1;
      const rhs = parseTerm(depth + 1);
      if (rhs === null) return null;
      value = operator === "+" ? value + rhs : value - rhs;
    }
    return value;
  }

  const result = parseExpr(0);
  if (result === null || pos !== tokens.length) return null;
  return result;
}

function evaluateExpression(input: string): number | null {
  const tokenized = tokenizeExpression(input);
  if (!tokenized) return null;
  const tokens: Token[] = tokenized;
  let pos = 0;

  function peekOp(...values: string[]): boolean {
    const token = tokens[pos];
    return token?.kind === "op" && values.includes(token.value);
  }

  function parseAtom(depth = 0): number | null {
    if (depth > MAX_DEPTH) return null;
    const token = tokens[pos];
    if (!token) return null;
    if (token.kind === "number") {
      pos += 1;
      return token.value;
    }
    if (token.kind === "op" && token.value === "-") {
      pos += 1;
      const value = parseAtom(depth + 1);
      return value === null ? null : -value;
    }
    if (token.kind === "op" && token.value === "+") {
      pos += 1;
      return parseAtom(depth + 1);
    }
    if (token.kind === "op" && token.value === "(") {
      pos += 1;
      const value = parseExpr(depth + 1);
      if (value === null || !peekOp(")")) return null;
      pos += 1;
      return value;
    }
    return null;
  }

  function parsePower(depth = 0): number | null {
    const base = parseAtom(depth);
    if (base === null) return null;
    if (peekOp("^")) {
      pos += 1;
      const exponent = parsePower(depth + 1);
      if (exponent === null) return null;
      return base ** exponent;
    }
    return base;
  }

  function parseTerm(depth = 0): number | null {
    let value = parsePower(depth);
    if (value === null) return null;
    while (peekOp("*", "/", "%")) {
      const operator = tokens[pos].kind === "op" ? tokens[pos].value : "";
      pos += 1;
      const rhs = parsePower(depth);
      if (rhs === null) return null;
      if (operator === "*") value *= rhs;
      else if (operator === "/") {
        if (rhs === 0) return null;
        value /= rhs;
      } else {
        if (rhs === 0) return null;
        value %= rhs;
      }
    }
    return value;
  }

  function parseExpr(depth = 0): number | null {
    let value = parseTerm(depth);
    if (value === null) return null;
    while (peekOp("+", "-")) {
      const operator = tokens[pos].kind === "op" ? tokens[pos].value : "";
      pos += 1;
      const rhs = parseTerm(depth);
      if (rhs === null) return null;
      value = operator === "+" ? value + rhs : value - rhs;
    }
    return value;
  }

  const result = parseExpr();
  if (result === null || pos !== tokens.length) return null;
  return result;
}

function isDecimalFreeAndDivisionFree(input: string): boolean {
  return !input.includes(".") && !input.includes("/");
}

function evaluateExactIntegerExpression(input: string): bigint | null {
  if (!isDecimalFreeAndDivisionFree(input)) return null;
  const tokenized = tokenizeExpression(input);
  if (!tokenized) return null;
  return evaluateExactIntegerArithmetic(tokenized);
}

function tryCalculator(query: string): ToolResult | null {
  const lower = query.toLowerCase().trim().replace(/[?!.]+$/, "");

  const percentMatch = lower.match(/^(\d+(?:\.\d+)?)\s*%\s*of\s*(\d+(?:\.\d+)?)$/);
  if (percentMatch) {
    const value = (Number(percentMatch[1]) / 100) * Number(percentMatch[2]);
    return { text: `${percentMatch[1]}% of ${percentMatch[2]} is ${formatNumber(value)}.` };
  }

  const sqrtMatch = lower.match(/^(?:square root of|sqrt of|sqrt)\s*(\d+(?:\.\d+)?)$/);
  if (sqrtMatch) {
    return { text: `The square root of ${sqrtMatch[1]} is ${formatNumber(Math.sqrt(Number(sqrtMatch[1])))}.` };
  }

  const patterns = [
    /^(?:what is|calculate|compute|work out|evaluate)\s+(.+)$/,
    /^(.+)$/,
  ];
  for (const pattern of patterns) {
    const match = lower.match(pattern);
    if (!match) continue;
    const expression = match[1].replace(/\bx\b/g, "*").replace(/\btimes\b/g, "*").replace(/\bdivided by\b/g, "/").replace(/\bplus\b/g, "+").replace(/\bminus\b/g, "-");
    if (!/^[0-9+\-*/%^().\s*]+$/.test(expression)) continue;
    const exact = evaluateExactIntegerExpression(expression);
    if (exact !== null) return { text: `${expression.trim()} = ${exact.toString()}.` };
    const value = evaluateExpression(expression);
    if (value === null) continue;
    return { text: `${expression.trim()} = ${formatNumber(value)}.` };
  }
  return null;
}

const CONVERSIONS: Record<string, { to: Record<string, number | ((value: number) => number)>; label: string }> = {
  km: { to: { mi: 0.621371, miles: 0.621371 }, label: "km" },
  kilometers: { to: { mi: 0.621371, miles: 0.621371 }, label: "km" },
  mi: { to: { km: 1.60934, kilometers: 1.60934 }, label: "mi" },
  miles: { to: { km: 1.60934, kilometers: 1.60934 }, label: "mi" },
  kg: { to: { lb: 2.20462, pounds: 2.20462 }, label: "kg" },
  kilograms: { to: { lb: 2.20462, pounds: 2.20462 }, label: "kg" },
  lb: { to: { kg: 0.453592, kilograms: 0.453592 }, label: "lb" },
  pounds: { to: { kg: 0.453592, kilograms: 0.453592 }, label: "lb" },
  m: { to: { ft: 3.28084, feet: 3.28084 }, label: "m" },
  meters: { to: { ft: 3.28084, feet: 3.28084 }, label: "m" },
  ft: { to: { m: 0.3048, meters: 0.3048 }, label: "ft" },
  feet: { to: { m: 0.3048, meters: 0.3048 }, label: "ft" },
  cm: { to: { in: 0.393701, inches: 0.393701 }, label: "cm" },
  inches: { to: { cm: 2.54 }, label: "in" },
  in: { to: { cm: 2.54 }, label: "in" },
  "°c": { to: { "°f": (v) => v * 1.8 + 32, fahrenheit: (v) => v * 1.8 + 32 }, label: "°C" },
  celsius: { to: { "°f": (v) => v * 1.8 + 32, fahrenheit: (v) => v * 1.8 + 32 }, label: "°C" },
  "°f": { to: { "°c": (v) => ((v - 32) * 5) / 9, celsius: (v) => ((v - 32) * 5) / 9 }, label: "°F" },
  fahrenheit: { to: { "°c": (v) => ((v - 32) * 5) / 9, celsius: (v) => ((v - 32) * 5) / 9 }, label: "°F" },
};

function tryConverter(query: string): ToolResult | null {
  const lower = query.toLowerCase().trim().replace(/[?!.]+$/, "");
  const match = lower.match(/^(?:convert\s+)?(\d+(?:\.\d+)?)\s*(°[cf]|°c|°f|kilometers|kilometres|miles|meters|feet|inches|pounds|kilograms|kg|km|mi|lb|m|cm|ft|in)\s*(?:to|in|->)\s*(°[cf]|°c|°f|kilometers|kilometres|miles|meters|feet|inches|pounds|kilograms|kg|km|mi|lb|m|cm|ft|in)$/);
  if (!match) return null;
  const value = Number(match[1]);
  const from = match[2];
  const to = match[3];
  const entry = CONVERSIONS[from];
  const factor = entry?.to[to];
  if (!entry || factor === undefined) return null;
  const result = typeof factor === "function" ? factor(value) : value * factor;
  return { text: `${match[1]} ${entry.label} is ${formatNumber(result)} ${to === "°f" ? "°F" : to === "°c" ? "°C" : to}.` };
}

function tryClock(query: string): ToolResult | null {
  const lower = query.toLowerCase();
  if (/\bwhat time is it\b|\bcurrent time\b|\btime now\b/.test(lower)) {
    const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" }).format(new Date());
    return { text: `It is ${time} here, in your browser's timezone.` };
  }
  if (/\bwhat day is (it|today)\b|\bwhat date is (it|today)\b|\btoday'?s date\b|\bdate today\b/.test(lower)) {
    const date = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());
    return { text: `Today is ${date}.` };
  }
  return null;
}

function tryRandom(query: string): ToolResult | null {
  const lower = query.toLowerCase();
  if (/roll (a |an )?(dice|die)/.test(lower)) {
    return { text: `Rolled a ${1 + Math.floor(Math.random() * 6)}.` };
  }
  if (/flip (a |an )?coin/.test(lower)) {
    return { text: Math.random() < 0.5 ? "Heads." : "Tails." };
  }
  const rangeMatch = lower.match(/random number (?:between|from)\s*(\d+)\s*(?:and|to|-)\s*(\d+)/);
  if (rangeMatch) {
    const low = Number(rangeMatch[1]);
    const high = Number(rangeMatch[2]);
    if (low <= high) {
      return { text: `Random number between ${low} and ${high}: ${low + Math.floor(Math.random() * (high - low + 1))}.` };
    }
  }
  if (/random number/.test(lower)) {
    return { text: `Random number: ${1 + Math.floor(Math.random() * 100)}.` };
  }
  return null;
}

function tryWebSearchLinkOut(query: string): ToolResult | null {
  const lower = query.toLowerCase();
  const weatherMatch = lower.match(/weather (?:in|for|at) (.+)$/);
  if (/\bweather\b/.test(lower)) {
    const place = weatherMatch?.[1]?.replace(/[?!.]+$/, "").trim();
    const q = place ? `weather ${place}` : "weather today";
    return {
      text: "I cannot check live weather from here, there is no server behind this chat. Here is a live lookup instead:",
      action: { label: "Search the web", href: `https://www.google.com/search?q=${encodeURIComponent(q)}` },
    };
  }
  const searchMatch = lower.match(/^(?:search the web for|web search for|search for|google|look up|find)\s+(.+)$/);
  if (searchMatch) {
    const term = searchMatch[1].replace(/[?!.]+$/, "").trim();
    if (term) {
      return {
        text: `Here is a live search for "${term}":`,
        action: { label: "Search the web", href: `https://www.google.com/search?q=${encodeURIComponent(term)}` },
      };
    }
  }
  return null;
}

const DETERMINISTIC_TOOLS: ReadonlyArray<(query: string) => ToolResult | null> = [
  tryCalculator,
  tryConverter,
  tryClock,
  tryRandom,
  tryWebSearchLinkOut,
];

export function tryTool(query: string): ToolResult | null {
  for (const tool of DETERMINISTIC_TOOLS) {
    const result = tool(query);
    if (result !== null) return result;
  }
  return null;
}
