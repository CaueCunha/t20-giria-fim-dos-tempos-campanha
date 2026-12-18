/**
 * Av1 · Loja da Belinda: a macro cria a Metais do Baixote como Mercador do módulo T20 Hayd Loja (v2.0+).
 * O módulo de loja não roda aqui: registramos só o que a macro usa dele (o módulo ativo e o tipo de ator
 * "t20-hayd-loja.mercador", com o mesmo modelo de dados da v2.0.0). Conferimos a prateleira, os preços do
 * Livro Básico, as flags que a loja lê e que rodar de novo não duplica nem sobrescreve nada.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { criarMundo, carregarModulo, problemas, limparRegistros, MODULO } from "./ajudantes.mjs";

const LOJA = "t20-hayd-loja";
const TIPO = `${LOJA}.mercador`;

const mundo = await criarMundo({ semente: "loja-belinda" });
await carregarModulo(mundo);
await mundo.game.modules.get(MODULO).api.puxar({ atos: ["ato1"] });
const macro = mundo.game.macros.find((m) => m.name === "Av1 · Loja da Belinda (T20 Hayd Loja)");

test("sem o T20 Hayd Loja, a macro só avisa", async () => {
	assert.ok(macro, "a macro está no compêndio da Av1");
	limparRegistros(mundo);
	await macro.execute();
	await mundo.aguardarOcioso();
	assert.equal(mundo.game.actors.filter((a) => a.type === TIPO).length, 0);
	assert.ok(mundo.notificacoes.some((n) => n.tipo === "warn" && /T20 Hayd Loja/.test(n.msg)), "avisa que falta o módulo");
	assert.deepEqual(problemas(mundo), []);
});

test("com o T20 Hayd Loja, cria a loja da Belinda", async () => {
	// O que a v2.0.0 registra: o módulo e o tipo de ator Mercador (scripts/mercador-app.js).
	mundo.registrarModulo(LOJA, { title: "T20 Hayd Loja", version: "2.0.0" });
	const { fields } = globalThis.foundry.data;
	const moeda = () => new fields.NumberField({ required: true, nullable: false, integer: true, min: 0, initial: 0 });
	class MercadorDados extends globalThis.foundry.abstract.TypeDataModel {
		static defineSchema() {
			return {
				dinheiro: new fields.SchemaField({ tc: moeda(), tp: moeda(), to: moeda(), tl: moeda() }),
				descricao: new fields.HTMLField({ required: false, blank: true, initial: "" }),
				attributes: new fields.SchemaField({
					conjuracao: new fields.StringField({ required: true, blank: true, initial: "" }),
					movement: new fields.ObjectField({ required: true, initial: {} })
				})
			};
		}
	}
	globalThis.CONFIG.Actor.dataModels[TIPO] = MercadorDados;
	// Melhorias nativas do T20 1.6 (o sistema monta CONFIG.upgradeEffects no ready).
	globalThis.CONFIG.upgradeEffects = [{ type: "improvement", name: "Certeira", itemType: ["weapon"], uuid: "Compendium.tormenta20.efeitos.ActiveEffect.certeira0000000" }];

	limparRegistros(mundo);
	await macro.execute();
	await mundo.aguardarOcioso();
	assert.deepEqual(problemas(mundo, { avisos: true }), []);

	const lojas = mundo.game.actors.filter((a) => a.type === TIPO);
	assert.equal(lojas.length, 1);
	const loja = lojas[0];
	assert.equal(loja.name, "Belinda Arting · Metais do Baixote");
	assert.equal(loja.system.dinheiro.to, 600);
	const cfg = loja.getFlag(LOJA, "mercador");
	assert.equal(cfg.estilo, "vendedor");
	assert.equal(cfg.ativo, true);
	// Arte da Belinda da Av1 (ator de apoio)
	const apoio = mundo.game.actors.find((a) => a.type !== TIPO && /belinda/i.test(a.name));
	assert.ok(apoio);
	assert.equal(loja.img, apoio.img);

	const item = (n) => loja.items.find((i) => i.name === n);
	assert.equal(loja.items.size, 97);
	assert.equal(item("Espada longa").system.preco, 15);
	// Alquimista (patamar iniciante): catalisadores com o preço do Livro Básico 1.3, nada acima de T$ 50.
	assert.equal(item("Ossos de Monstro").system.preco, 45);
	assert.equal(item("Baga-de-Fogo").system.preco, 30);
	assert.equal(item("Fogo alquímico").system.preco, 10);
	for (const n of ["Ácido", "Bomba", "Essência de mana", "Ossos de Monstro", "Pó de Giz"]) assert.ok(item(n)?.system.preco <= 50, n);
	assert.equal(item("Espada longa").getFlag(LOJA, "reposicao"), "1d4");
	assert.equal(item("Ração de viagem").getFlag(LOJA, "ilimitado"), true);
	assert.equal(item("Poção de Curar Ferimentos (2d8+2 PV)").system.preco, 30);
	const sup = item("Espada longa superior (Certeira)");
	assert.equal(sup.system.preco, 315);
	assert.equal(sup.getFlag(LOJA, "aprimoramentos").nMelhorias, 1);
	assert.deepEqual([...(sup.system.upgrades?.improvement ?? [])], ["Compendium.tormenta20.efeitos.ActiveEffect.certeira0000000"]);
	assert.equal(item("Cota de malha superior (Reforçada)").system.preco, 450);
	assert.equal(item("Estadia confortável (1 noite)").system.preco, 4);
	assert.ok(!loja.items.some((i) => /arco-[íi]ris/i.test(i.name)), "sem metal arco-íris");
	// Tudo que a loja vende é de um tipo que o Mercador põe na prateleira.
	assert.ok(loja.items.every((i) => ["arma", "equipamento", "consumivel", "tesouro"].includes(i.type)));
	assert.ok(mundo.chat.length > 0, "resumo para o Mestre no chat");
});

test("rodar de novo só acrescenta o que falta", async () => {
	const loja = mundo.game.actors.find((a) => a.type === TIPO);
	const espada = loja.items.find((i) => i.name === "Espada longa");
	await espada.update({ "system.preco": 20 });
	await loja.deleteEmbeddedDocuments("Item", [loja.items.find((i) => i.name === "Tocha").id]);
	limparRegistros(mundo);
	await macro.execute();
	await mundo.aguardarOcioso();
	assert.deepEqual(problemas(mundo, { avisos: true }), []);
	assert.equal(mundo.game.actors.filter((a) => a.type === TIPO).length, 1);
	assert.equal(loja.items.size, 97);
	assert.equal(loja.items.find((i) => i.name === "Espada longa").system.preco, 20, "o que o Mestre editou fica como está");
});
