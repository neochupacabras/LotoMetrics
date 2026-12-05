import { describe, expect, it } from "vitest";
import { ehErroTransitorio } from "./db";

describe("ehErroTransitorio", () => {
  it("repete quando o Supavisor não alcança o Postgres", () => {
    expect(ehErroTransitorio(new Error("Failed to connect to database: {:error, :timeout}"))).toBe(true);
  });

  it("repete os erros de conexão do pg", () => {
    expect(ehErroTransitorio(new Error("timeout exceeded when trying to connect"))).toBe(true);
    expect(ehErroTransitorio(new Error("Connection terminated unexpectedly"))).toBe(true);
    expect(ehErroTransitorio(new Error("read ECONNRESET"))).toBe(true);
  });

  it("não repete erro de SQL", () => {
    expect(ehErroTransitorio(new Error('relation "foo" does not exist'))).toBe(false);
    expect(ehErroTransitorio(new Error("syntax error at or near \"SELEC\""))).toBe(false);
  });
});
