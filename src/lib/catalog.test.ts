import { describe, it, afterEach } from "node:test";
import { strict as assert } from "node:assert";
import { getBaseProducts, loadCustom, loadOverrides, mergeCatalog } from "./catalog";
import { categorizeProduct, countByCategory } from "./categories";

afterEach(() => { Reflect.deleteProperty(globalThis, "window"); });

describe("catálogo real e recuperação", () => {
  it("tem mais de 100 kits com foto, nome e categoria", () => {
    const products = getBaseProducts();
    assert.ok(products.length > 100);
    assert.ok(products.every((p) => p.image && p.title && categorizeProduct(p).length > 0));
    for (const [id, count] of Object.entries(countByCategory(products))) {
      assert.equal(count, products.filter((p) => categorizeProduct(p).includes(id)).length);
    }
  });
  it("recupera catálogo se armazenamento do navegador for bloqueado", () => {
    Object.defineProperty(globalThis, "window", { configurable: true, value: { get localStorage() { throw new Error("Bloqueado"); } } });
    assert.equal(mergeCatalog(loadOverrides(), loadCustom()).length, getBaseProducts().length);
  });
  it("ignora dados locais nulos sem travar", () => {
    Object.defineProperty(globalThis, "window", { configurable: true, value: { localStorage: { getItem: () => "null" } } });
    assert.equal(mergeCatalog(loadOverrides(), loadCustom()).length, getBaseProducts().length);
  });
  it("preserva seleção de kits e ocultação cadastrada", () => {
    const first = getBaseProducts()[0];
    assert.ok(first);
    const products = mergeCatalog({ [first.id]: { hidden: true } }, []);
    assert.equal(products.length, getBaseProducts().length - 1);
    assert.ok(!products.some((p) => p.id === first.id));
  });
});