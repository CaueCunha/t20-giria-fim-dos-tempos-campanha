/* =====================================================================
 * FIM DOS TEMPOS · ARCO 1 · AVENTURA EXTRA · "ESPECIAL DE GATAL"
 * Gerador de conteúdo para Foundry VTT v14 + sistema Tormenta20 (Vizael 1.6.x)
 *
 * COMO USAR
 *   1. Crie uma macro do tipo "Script" (como Mestre), cole este arquivo inteiro e execute.
 *   2. Ele cria pastas "FdT · Arco 1 · Especial de Gatal" com:
 *      - Garbin (a Fada Madrinha disfarçada), os seis amigos (deuses disfarçados) e os gnolls
 *        da contingência.
 *      - Os seis presentes dos amigos como itens (Flauta Animalizante, Balança Moral, Alev,
 *        Criadora de Meios, Copo de Ar e Truque na Mágica).
 *      - Tabelas: Matérias-primas para Presentes (1d100) e Garbin Agora Parece...
 *      - Diário com guia, poema de abertura, fases, regras de fabricação e de entrega, os
 *        amigos de verdade, recompensas, contingência e epílogo, mais handouts para os jogadores.
 *      - Macros: Oficina de Gatal (relógio, fabricação, entrega e recompensas), Garbin Muda de
 *        Novo, Perseguição aos Gnolls e Usar Presente de Gatal.
 *   3. Rodar de novo apaga (depois de confirmar) o que foi criado antes e recria tudo.
 *      Só são apagados documentos com a marca flags.world.fdt = "a1gatal".
 *
 * Feito a partir do código do sistema (master, out/2026); não foi testado num Foundry rodando.
 * Veja o guia a1-especial-de-gatal.md.
 * ===================================================================== */
(async () => {
	// Testes dos PJs: a macro pede, o jogador rola pelo card no chat (módulo; sem ele, a macro rola).
	const FDT_TESTE = 'const fdtApi = game.modules.get("giriarpg-fim-dos-tempos")?.api;\nif (!fdtApi?.testes) throw new Error("Fim dos Tempos: ative o módulo T20 Giria - Fim dos Tempos (Campanha) para usar esta macro.");\nconst fdtTestes = (lista) => fdtApi.testes.lista(lista);\nconst fdtTeste = async (ator, pericia, o = {}) => (await fdtTestes([{ ...o, ator, pericia }]))[0];\nconst fdtAplicar = fdtApi.testes.coletor();\nconst fdtEnviar = (dados) => fdtAplicar.enviar(dados);\n';
	// Macros que pedem testes ou aplicam algo: o prefixo acima entra no comando, a macro roda dentro de um try/finally
	// (no fim, os botões que sobraram vão para o Mestre) e as mensagens dela levam os botões do Mestre (fdtEnviar).
	const usaFdt = (fn) => /fdtTestes?\(|fdtAplicar|fdtEnviar/.test(fn.toString());
	const codigo = (fn) => (usaFdt(fn) ? fn.toString().replace(/\bChatMessage\.create\(/g, "fdtEnviar(") : fn.toString());
	const chamar = (fn, chamada) => (usaFdt(fn) ? `try {\n\tawait ${chamada};\n} finally {\n\tawait fdtAplicar.fim();\n}` : `await ${chamada};`);
	if (!game.user.isGM) return ui.notifications.error("Só o Mestre pode rodar este gerador.");

	const TAG = "a1gatal";
	const ARTE = "modules/giriarpg-fim-dos-tempos/assets/arco1/especial-de-gatal";
	const FLAGS = (role) => ({ world: role ? { fdt: TAG, fdtRole: role } : { fdt: TAG } });
	const T20I = "systems/tormenta20/icons";

	/* ------------------------------------------------------------------ */
	/* 0. Limpeza do que foi gerado antes                                   */
	/* ------------------------------------------------------------------ */
	const isOurs = (d) => d.getFlag?.("world", "fdt") === TAG;
	const colecoes = [game.actors, game.items, game.journal, game.tables, game.macros];
	const antigos = colecoes.flatMap((c) => c.filter(isOurs));
	if (antigos.length) {
		const ok = await foundry.applications.api.DialogV2.confirm({
			window: { title: "O Especial de Gatal: recriar conteúdo" },
			content: `<p>Já existem <b>${antigos.length}</b> documentos gerados para o Especial de Gatal.</p>
				<p>Eles serão <b>apagados e recriados</b>. Tokens já colocados em cenas continuam lá, mas
				perdem o vínculo com os atores antigos.</p><p>Continuar?</p>`
		});
		if (!ok) return;
		for (const c of colecoes) {
			const ids = c.filter(isOurs).map((d) => d.id);
			if (ids.length) await c.documentClass.deleteDocuments(ids);
		}
		const pastas = game.folders.filter(isOurs).map((f) => f.id);
		if (pastas.length) await Folder.deleteDocuments(pastas);
	}

	/* ------------------------------------------------------------------ */
	/* 1. Construtores (mesmos dos outros geradores)                                */
	/* ------------------------------------------------------------------ */
	const NOME_PASTA = "FdT · Arco 1 · Especial de Gatal";
	const pasta = {};
	for (const type of ["Actor", "Item", "JournalEntry", "RollTable", "Macro"]) {
		pasta[type] = (await Folder.create({ name: NOME_PASTA, type, color: "#7a3a3a", flags: FLAGS() })).id;
	}

	const p = (...linhas) => linhas.map((l) => `<p>${l}</p>`).join("");

	/** Efeito ativo. changes: [chave, valor, tipo?] */
	const fx = (name, img, changes = [], o = {}) => ({
		name,
		img: img ?? "icons/svg/aura.svg",
		type: "base",
		transfer: o.transfer ?? false,
		disabled: o.disabled ?? false,
		duration: o.duration ?? {},
		description: o.description ?? "",
		statuses: o.statuses ?? [],
		flags: o.flags ?? FLAGS(),
		system: {
			changes: changes.map(([key, value, type]) => ({ key, value, type: type ?? "add", phase: "initial", priority: null })),
			onuse: o.onuse ?? false,
			abilityUse: { types: o.types ?? [], names: o.names ?? [], automatic: o.automatic ?? false, aumenta: false, custo: o.custo ?? 0, description: "" }
		}
	});
	/** Botão de condição no card (o nome é resolvido para a condição do sistema). */
	const cond = (nome) => fx(nome, null);
	/** Bônus opcional marcado na janela de rolagem. */
	const aoUsar = (name, img, changes, types, names = []) =>
		fx(name, img, changes, { onuse: true, disabled: true, transfer: true, types, names });
	/** Efeito ligado/desligado na aba de efeitos do ator. */
	const chave = (name, img, changes, ligado = false, description = "") => fx(name, img, changes, { disabled: !ligado, description });
	/** Em chamas com dano rolado no início de cada turno da vítima. */
	const emChamas = () => fx("Incendiado (em chamas)", "icons/magic/fire/flame-burning-embers-yellow.webp",
		[["danoContinuo", "1d6[fogo]", "custom"]], { statuses: ["emchamas"], description: "1d6 de fogo no início de cada turno. Ação padrão para apagar." });

	const rolagem = (name, parts, i = 0) => ({
		name,
		key: `dano${i}`,
		type: "dano",
		parts: parts.map(([f, t]) => [f, t ?? "", ""]),
		versatil: "",
		adaptavel: ""
	});

	const base = (o) => ({
		ativacao: { execucao: o.exec ?? "", custo: o.custo ?? 0, qtd: "", condicao: o.condicao ?? "", special: "" },
		alcance: o.alcance ?? "none",
		alvo: o.alvo ?? "",
		area: o.area ?? "",
		duracao: { value: o.durV ?? 0, units: o.durU ?? "inst", special: "" },
		resistencia: { pericia: "", atributo: "", bonus: 0, txt: o.save ?? "" },
		rolls: (o.rolls ?? []).map((r, i) => rolagem(r[0], r[1], i))
	});

	/** Poder / habilidade de criatura. */
	const poder = (name, img, desc, o = {}) => ({
		name,
		type: "poder",
		img: img ?? "icons/svg/item-bag.svg",
		flags: FLAGS(),
		effects: o.effects ?? [],
		// Poderes não têm o campo "alvo" no sistema: o texto vai para a descrição.
		system: (({ alvo, ...b }) => ({ description: { value: alvo ? `<p><b>Alvo:</b> ${alvo}</p>${desc}` : desc }, tipo: o.tipo ?? "ability", subtipo: o.subtipo ?? "", ...b }))(base(o))
	});

	/** Magia de NPC. */
	const magia = (name, img, desc, o = {}) => ({
		name,
		type: "magia",
		img,
		flags: FLAGS(),
		effects: o.effects ?? [],
		system: { description: { value: desc }, tipo: o.tipoMagia ?? "div", circulo: o.circulo ?? 1, escola: o.escola ?? "evo", preparada: true, ...base(o) }
	});

	/** Arma de NPC: usa a perícia do NPC (que já tem o bônus do livro) + ajuste. */
	/** Efeito de Uso que mora na própria arma: o T20 só o oferece ao atacar com ela se o tipo for "self" ("attack" vale para as OUTRAS armas do ator). */
	const daArma = (effects) => effects.map((e) => (e.system?.onuse ? { ...e, system: { ...e.system, abilityUse: { ...e.system.abilityUse, types: ["self"] } } } : e));
	const arma = (name, img, { pericia = "luta", atributo = "for", proposito = "corpo-a-corpo", ajuste = 0, dano, tipo, extra = [], critM = 20, critX = 2, alcance = "", desc = "", effects = [] }) => ({
		name,
		type: "arma",
		img,
		flags: FLAGS(),
		effects: daArma(effects),
		system: {
			description: { value: desc },
			equipado: 1,
			qtd: 1,
			criticoM: critM,
			criticoX: critX,
			alcance,
			proficiencia: "simples",
			proposito,
			empunhadura: "uma",
			rolls: [
				{ name: "Ataque", key: "ataque0", type: "ataque", parts: [["1d20", "", ""], [pericia, atributo, ""], [String(ajuste), "", ""]], versatil: "", adaptavel: "" },
				{ name: "Dano", key: "dano1", type: "dano", parts: [[dano, tipo, ""], ["", "", ""], ...extra.map(([f, t]) => [f, t, ""])], versatil: "", adaptavel: "" }
			]
		}
	});
	const distancia = (name, img, o) => arma(name, img, { pericia: "pont", atributo: "des", proposito: "disparo", ...o });

	const ATR_PERICIA = { luta: "for", atle: "for", pont: "des", inic: "des", refl: "des", furt: "des", acro: "des", fort: "con", perc: "sab", vont: "sab", intu: "sab", sobr: "sab", reli: "sab", atua: "car", enga: "car", dipl: "car", inti: "car", mist: "int", ofi0: "int", conh: "int", pilo: "des", inve: "int", ladi: "des", guer: "int", cura: "sab", nobr: "int", ades: "car" };

	/**
	 * Cria um NPC. pericias: { chave: valor final do livro }. Fórmula: meio nível + atributo + outros.
	 * res: { tipo: { base, imunidade, vulnerabilidade } }; "dano" é a RD geral.
	 */
	async function criarNPC(d) {
		const nivel = Number(d.nd) || 1;
		const meio = Math.floor(nivel / 2);
		const atr = d.atr;
		const lado = d.tokenSize ?? 1;
		const actor = await Actor.create({
			name: d.name,
			type: "npc",
			img: d.img,
			folder: pasta.Actor,
			flags: FLAGS(d.role),
			prototypeToken: {
				name: d.tokenName ?? d.name,
				actorLink: d.link ?? false,
				disposition: d.disposition ?? -1,
				displayName: 20,
				displayBars: 20,
				bar1: { attribute: "attributes.pv" },
				width: lado,
				height: lado,
				texture: { src: d.token ?? d.img },
				sight: { enabled: true }
			},
			system: {
				atributos: Object.fromEntries(Object.entries(atr).map(([k, v]) => [k, { base: v, bonus: 0, racial: 0 }])),
				attributes: {
					nd: String(d.nd),
					cd: d.cd ?? 15,
					pv: { value: d.pv, max: d.pv, temp: 0 },
					pm: { value: d.pm ?? 0, max: d.pm ?? 0, temp: 0 },
					defesa: { base: d.def - (atr.des ?? 0), bonus: [], outros: 0 },
					movement: { walk: { base: d.walk ?? 9, bonus: [] }, swim: { base: d.swim ?? 0, bonus: [] }, fly: { base: d.fly ?? 0, bonus: [] }, climb: { base: d.climb ?? 0, bonus: [] } },
					sentidos: { value: d.sentidos ?? [], custom: "" },
					conjuracao: d.conjuracao ?? "sab"
				},
				detalhes: {
					tipo: d.tipo,
					raca: d.raca ?? "",
					role: d.papel ?? "solo",
					tesouro: d.tesouro ?? "Nenhum.",
					resistencias: d.resTxt ?? "",
					ataquescac: d.ataquesTxt ?? "",
					ataquesad: d.ataquesAdTxt ?? "",
					equipamento: d.equipTxt ?? "",
					biography: { value: d.bio ?? "", public: "" }
				},
				tracos: { tamanho: d.tamanho ?? "med", ic: { value: d.ic ?? [], custom: d.icCustom ?? "" }, idiomas: { value: ["comum"] } }
			},
			effects: d.effects ?? []
		});

		const up = {};
		for (const [k, alvo] of Object.entries(d.pericias ?? {})) {
			up[`system.pericias.${k}.treinado`] = false;
			up[`system.pericias.${k}.outros`] = alvo - meio - (atr[ATR_PERICIA[k]] ?? 0);
		}
		for (const [k, r] of Object.entries(d.recursos ?? {})) {
			up[`system.resources.${k}.value`] = r.value;
			up[`system.resources.${k}.max`] = r.max;
			up[`system.resources.${k}.label`] = r.label;
		}
		for (const [tipo, r] of Object.entries(d.res ?? {})) {
			for (const [campo, v] of Object.entries(r)) up[`system.tracos.resistencias.${tipo}.${campo}`] = v;
		}
		if (Object.keys(up).length) await actor.update(up);
		// statblockParsing evita que o sistema "limpe" a perícia do ataque das armas de NPC.
		if (d.items?.length) await actor.createEmbeddedDocuments("Item", d.items, { statblockParsing: true });
		return actor;
	}

	/** Copia uma ameaça do compêndio do sistema, com a marca deste gerador. */
	const clonarAmeaca = async (id, nome, o = {}) => {
		const doc = await game.packs.get("tormenta20.ameacas")?.getDocument(id).catch(() => null);
		if (!doc) return null;
		const data = doc.toObject();
		delete data._id;
		data.name = nome;
		data.folder = pasta.Actor;
		data.flags = foundry.utils.mergeObject(data.flags ?? {}, FLAGS(o.role));
		data.prototypeToken.name = o.tokenName ?? nome;
		data.system.detalhes ??= {};
		data.system.detalhes.biography ??= { value: "", public: "" };
		data.system.detalhes.biography.value = `${o.bio ?? ""}<hr>${data.system.detalhes.biography.value ?? ""}`;
		return Actor.create(data);
	};

	/* ------------------------------------------------------------------ */
	/* 2. Dados da aventura (fonte única para atores, macros e diário)      */
	/* ------------------------------------------------------------------ */
	const AMIGOS = {
		halinn: { nome: "Halinn, o Silvestre", deus: "Allihanna", perfil: "Um homem que gosta de viver na floresta, entre os animais. Odeia caçar, mas entende os ciclos da vida natural.", presente: "flauta", pericias: "Ofício (artesão ou marceneiro), Sobrevivência, Adestramento", gosta: [3, 28, 34, 63, 30, 50], naoGosta: [35, 94, 16, 72] },
		yrma: { nome: "Yrma, a Reguladora", deus: "Khalmyr", perfil: "Uma mulher que aprecia ordem e justiça. Quer o bem de todos, mas não a custo das leis.", presente: "balanca", pericias: "Ofício (artesão, ferreiro ou joalheiro), Conhecimento, Nobreza", gosta: [7, 95, 79, 75, 41, 87, 40], naoGosta: [88, 89, 92] },
		berent: { nome: "Berent, o Umbroso", deus: "Tenebra", perfil: "Um homem esperto que ama a noite, a sedução e os truques. Tem seu lado perigoso, mas é divertido.", presente: "alev", pericias: "Ofício (alfaiate ou artesão), Enganação, Ladinagem", gosta: [88, 80, 92, 89, 68, 45, 46], naoGosta: [47, 93] },
		larsen: { nome: "Larsen Pugnaz", deus: "Arsenal", perfil: "Uma pessoa determinada a vencer a todo custo, que aprecia a luta e despreza o derrotismo. Gosta de colecionar objetos.", presente: "criadora", pericias: "Ofício (armeiro ou ferreiro), Luta, Guerra", gosta: [1, 13, 77, 18, 27, 39, 82], naoGosta: [100, 31, 90] },
		enoa: { nome: "Enoa, a Pelágica", deus: "Oceano", perfil: "Uma mulher fascinada pelos mistérios e seres marinhos. Mantém-se longe de tudo e todos, parecendo sempre em calmaria profunda.", presente: "copo", pericias: "Ofício (artesão ou joalheiro), Conhecimento, Sobrevivência", gosta: [69, 24, 55, 81, 78, 49, 59], naoGosta: [43, 44, 27] },
		nan: { nome: "Nan Hierofante", deus: "Wynna", perfil: "Uma pessoa que ama as artes arcanas acima de tudo, muito generosa e exuberante. Imprevisível, em geral é o centro das atenções.", presente: "truque", pericias: "Misticismo, Atuação, Ofício (artesão ou alquimista)", gosta: [59, 96, 53, 14, 23, 62, 45], naoGosta: [87, 56, 99] }
	};
	const OBJETOS = ["Manopla com sete dedos", "Sandália para um gigante", "Flores secas aromáticas", "Jarro cheio de dentes de todas as raças", "Manivela metálica", "Cabeça de boneca", "Balança mal ajustada", "Balde de ouro", "Engrenagens de bronze", "Dois tijolos",
		"Três peças de um quebra-cabeças de madeira", "Alfinete de segurança", "Lâmina de faca", "Papéis coloridos", "Pintura de um goblin", "Conjunto de costelas", "Cordas de alaúde", "Martelo pequeno", "Pavio muito longo", "Frasco de óleo alquímico (base para qualquer produto)",
		"Baú sem tampa", "Corneta amassada", "Títere com cordas", "Lentes de uma luneta", "Botões dourados", "Tesoura sem ponta", "Carga de pólvora", "Monte de gravetos", "Traje cerimonial de Tamu-ra cortado na metade", "Cartola feita de folhas trançadas",
		"Almofada felpuda", "Hélice de brinquedo", "Calças para um centauro", "Viveiro de insetos", "Mangusto empalhado", "Quatro molas", "Apito estridente", "Cachimbo sem fundo", "Duas ferraduras", "Ampulheta intacta, mas sem areia",
		"Tabuleiro de xadrez", "Tambor em miniatura", "Saquinho de pimenta moída", "Frigideira engordurada", "Frasco de tinta roxa", "Incenso malcheiroso", "Fivela com o símbolo de Azgher", "Roda de carroça", "Xícara delicada", "Pente de âmbar com metade dos dentes",
		"Agulha e linha", "Seis pregos", "Giz multicolorido", "Alvo para dardos", "Bolinhas de vidro", "Barra de sabão", "Corrente circular", "Chave decorada", "Cristal prismático", "Olho falso",
		"Pequeno sino", "Bengala espiralada", "Cera de abelha", "Prato de orquestra", "Coleira decorada", "Pistola sem partes funcionais (só cano e coronha)", "Frasco de cola", "Gravata borboleta berrante", "Colar de pérolas obviamente falsas", "Pequeno osso esculpido na forma de um pequeno osso",
		"Pote transparente com um mosquito morto", "Coleção de borboletas (1d12 borboletas)", "Cartaz de \"procurado\" com o retrato e o nome recortados (recompensa T$ 1.000)", "Pipa com estrutura de chumbo", "Cubo de pedra absolutamente perfeito", "Dois monóculos", "Escudo totalmente enferrujado", "Regador furado", "Ábaco barulhento", "Máscara de festa deluxe",
		"Bico de pato pintado de verde", "Haltere extremamente leve", "Bandeira com o desenho de uma montanha", "Pera de porcelana", "Vassoura obra-prima", "Gaiola de pássaros", "Placa onde se lê \"proibido usar perícias\"", "Baralho com 52 ases", "Dado de 6 faces, numeradas 23, 0, 814, 9, 5.309 e 6", "Parafuso de borracha",
		"Ânfora cheia de melado", "Espelho que distorce a imagem", "Lampião feito de açúcar", "Pele de urso", "Régua com marcações aleatórias", "Pó de meteoro", "Torneira emperrada", "Colher dupla", "Nabos em conserva", "Pá de pelúcia"];
	// Garbin muda de raça a cada olhar. Os quatro primeiros são do livro, na ordem; os outros o livro sugere "forçar a barra".
	const GARBIN = [
		["humano", "um humano idoso, baixinho e gorducho, de barba branca e avental de couro"],
		["hynne", "um hynne, sem dúvida: os pés descalços e peludos aparecem por baixo do avental"],
		["anao", "claramente um anão, com a barba trançada e um orgulho enorme do próprio martelo"],
		["elfo", "um elfo muito baixinho, de orelhas pontudas escondidas no gorro"],
		["silfide", "uma sílfide! As asinhas tremulam enquanto ela ajeita um laço de fita"],
		["minotauro", "um minotauro bonachão, com o gorro enfiado entre os chifres"],
		["sereia", "uma sereia, de cauda e tudo, sentada num balde, dando instruções"],
		["goblin", "um goblin velhinho e risonho, remendando a própria barba"],
		["kliren", "um kliren de óculos grossos, que corrige a sua técnica de embrulho"],
		["qareen", "um qareen de olhos brilhantes, que garante que não pode realizar desejos (hoje)"],
		["dahllan", "uma dahllan de cabelos de folha, com flores brotando no gorro"],
		["minotauro", "de novo um minotauro... ou era uma minotaura? Garbin ri e diz que tanto faz"]
	];
	// Perigo complexo "A Oficina de Gatal" (adaptação nossa: o livro só traz as regras de fabricação).
	// Contratempos rolados no início de cada hora: [chave, nome, texto].
	const CONTRATEMPOS = [
		["nevasca", "Nevasca pela janela quebrada", "O vento gelado entra pela janela que os gnolls quebraram e apaga a lareira. Cada personagem faz <b>Fortitude CD 15</b>; quem falhar sofre <b>–2 nos testes desta hora</b>. A ação <i>Tapar a janela</i> resolve de vez (o contratempo não volta)."],
		["ferramenta", "Ferramenta quebrada", "A ferramenta que alguém ia usar estava rachada pelos gnolls e se parte. Um personagem aleatório sofre <b>–5 para fabricar nesta hora</b>, a menos que use as próprias ferramentas (o livro permite) ou alguém faça <i>Consertar a ferramenta</i>."],
		["sumido", "Sumiu no meio da bagunça", "Um objeto ainda disponível (sorteado) rola para baixo dos escombros. Fica <b>indisponível</b> até alguém <i>Vasculhar os escombros</i>."],
		["garbin", "Garbin muda de novo", "Garbin se ergue num cotovelo para dar um palpite... e agora é de outra raça (use <i>Garbin Muda de Novo</i>). Quem fizer <i>Ouvir Garbin</i> nesta hora recebe o conselho."],
		["calmaria", "A neve cai em silêncio", "Nada atrapalha. A lareira estala, o vinho quente de Garbin perfuma a oficina."],
		["espirito", "Espírito gatalino", "Alguém começa a cantarolar uma canção de Gatal e o clima contagia: <b>+2 em todos os testes desta hora</b>."]
	];
	const ACOES_PERIGO = {
		vasculhar: ["Vasculhar os escombros", ["perc", "inve"], 15, "Tira dos escombros 3 objetos ainda soterrados (+1 a cada 5 acima da CD), que passam a estar à vista para fabricar, e devolve todos os objetos sumidos."],
		salvar: ["Salvar um objeto estragado", ["ofic"], 20, "Um objeto estragado (número no campo Objeto) volta a ficar disponível."],
		estudar: ["Estudar a lista de Garbin", ["intu", "conh"], 20, "O Mestre recebe o gabarito do amigo escolhido (objetos de que ele gosta e de que não gosta) e dá dicas ao jogador. O presente combina (+5 na entrega) se usar 2 ou mais objetos do gabarito. Passar por 5 ou mais: o Mestre também recebe qual deus o amigo lembra, para dar uma pista."],
		embrulhar: ["Embrulhar o presente", ["ofic", "atua"], 15, "Presente pronto do amigo escolhido ganha preparo especial (+5 na entrega)."],
		janela: ["Tapar a janela", ["atle", "ofic"], 15, "Acaba com a nevasca: ninguém sofre –2 e o contratempo não volta."],
		consertar: ["Consertar a ferramenta", ["ofic"], 15, "Tira o –5 da ferramenta quebrada nesta hora."],
		ouvir: ["Ouvir Garbin", ["dipl"], 15, "Garbin aconselha: +2 no próximo teste de fabricar de quem ouviu (vale a qualquer hora)."]
	};

	/* ------------------------------------------------------------------ */
	/* 3. Atores                                                            */
	/* ------------------------------------------------------------------ */
	const atores = {};
	atores.garbin = await criarNPC({
		name: "Garbin, o Mascate (Fada Madrinha)",
		tokenName: "Garbin",
		role: "garbin",
		link: true,
		disposition: 1,
		img: `${T20I}/racas/humano.webp`,
		nd: "1/4",
		cd: 10,
		tipo: "esp",
		papel: "special",
		atr: { for: -1, des: 0, con: 0, int: 2, sab: 3, car: 4 },
		pv: 0,
		def: 10,
		walk: 6,
		bio: p("Dono da oficina, artesão e comerciante que fabrica os presentes de Gatal dos viajantes. Encontrado no chão, quase morto (com zero pontos de vida), depois que um bando de gnolls quebrou tudo.",
			"Parece um humano idoso, baixinho e gorducho... depois um hynne, depois claramente um anão, depois um elfo muito baixinho. Force a barra cada vez mais (sílfide, minotauro, sereia...), variando gênero e descrição, mas sempre um artesão inofensivo, prestativo, bem-intencionado e meio atrapalhado. Use a macro <i>Gatal · Garbin Muda de Novo</i>: ela troca a imagem do token também.",
			"<b>Verdade:</b> Garbin é a <b>Fada Madrinha</b>, uma entidade sem raça, gênero ou idade, que só existe para distribuir presentes, fomentar a amizade e promover o espírito gatalino. Mesmo com poções e magias de cura, \"não vai ter forças para ajudar\".",
			"Ficha só para ter um token. Ele não luta.")
	});
	await atores.garbin.update({ "system.attributes.pv.max": 20 }); // PV máximos inferidos; ele começa com 0
	atores.gnoll = await clonarAmeaca("b1832Q9gYDlDpSbF", "Gnoll Arruaceiro de Gatal", {
		role: "gnoll",
		bio: p("Os gnolls que destruíram a oficina e espancaram Garbin. A neve já apagou as pegadas e eles estão muito longe: a aventura não é sobre eles. Só servem para a contingência <b>Sem Espírito Gatalino</b> (uma perseguição em que o grupo nunca os alcança).")
	});
	// Perigo complexo como ator do tipo nativo do sistema (hazard: Objetivo, Efeito e Ações), no formato que o
	// importador/monitor de perigos do T20 Hayd GMTools lê: ações "Nome (Perícia ou Perícia CD 20) texto" e o
	// estado do monitor pronto em flags["t20-hayd-gmtools"].perigo.
	const OFICIOS = ["Ofício: Artesão", "Ofício: Alfaiate", "Ofício: Alquimista", "Ofício: Armeiro", "Ofício: Cozinheiro", "Ofício: Engenhoqueiro"];
	const ROTULO = { perc: "Percepção", inve: "Investigação", intu: "Intuição", conh: "Conhecimento", atua: "Atuação", atle: "Atletismo", dipl: "Diplomacia" };
	const rotulos = (per) => per.flatMap((k) => (k === "ofic" ? OFICIOS : [ROTULO[k] ?? k]));
	const acoesHayd = [
		{ nome: "Fabricar", pericias: OFICIOS, cd: 25, testeTexto: "Ofício CD 25",
			texto: "Regra do livro. A CD sobe +2 por objeto além do terceiro. Mínimo de 3 objetos à vista; perícia que faça sentido com o presente (veja o gabarito; seja generoso). Leva 1 hora, mais 1 por objeto extra. A primeira falha não estraga nada, a segunda estraga um objeto aleatório, falhar por 5 ou mais estraga todos. Cada sucesso é um presente pronto." },
		{ nome: "Ajudar", pericias: OFICIOS, cd: 10, testeTexto: "Ofício CD 10",
			texto: "Regra do livro: +1 e mais +1 a cada 10 acima. Cada hora extra no mesmo presente dá outro teste de ajuda, inclusive a si mesmo." },
		...Object.values(ACOES_PERIGO).map(([n, per, cd, t]) => ({ nome: n, pericias: rotulos(per), cd, testeTexto: `${per.map((k) => (k === "ofic" ? "Ofício" : ROTULO[k] ?? k)).join(" ou ")} CD ${cd}`, texto: t }))
	].map((a) => ({ ...a, semTeste: false, sucessosExigidos: null, aumentoCd: null, contaDobro: false }));
	const efeitoHayd = "No início de cada hora, role 1d6 na tabela Contratempos da Oficina.";
	atores.perigo = await Actor.create({
		name: "A Oficina de Gatal (perigo complexo)",
		type: "hazard",
		img: `${ARTE}/oficina-contratempos.webp`,
		folder: pasta.Actor,
		flags: {
			...FLAGS("perigoOficina"),
			"t20-hayd-gmtools": {
				perigo: {
					estrutura: { rodadas: 5, acoes: acoesHayd },
					rodada: 1,
					participantes: [],
					declaracoes: [],
					historico: [],
					maxRodadas: 5,
					contador: { valor: 0, meta: 6 },
					contadorFalhas: { valor: 0, meta: null },
					efeitosRodada: [{ momento: "inicio", texto: efeitoHayd, formula: "", tipo: "" }],
					danos: [],
					notas: "Sucessos = presentes prontos (meta 6). Ações de apoio não contam como sucesso: tire do contador. Contratempos: tabela Contratempos da Oficina ou macro Gatal · A Oficina (perigo complexo)."
				}
			}
		},
		prototypeToken: { name: "Oficina de Gatal", actorLink: true, disposition: 0, texture: { src: `${ARTE}/oficina-contratempos.webp` } },
		system: {
			attributes: { nd: "3" },
			detalhes: {
				goal: p("Acumular 6 sucessos em Fabricar: ter os <b>seis presentes prontos</b> antes da meia-noite. O perigo dura 5 rodadas (uma hora cada, das 19h à meia-noite)."),
				effects: p("<i>Adaptação nossa: o livro não traz um perigo complexo nesta aventura.</i> Cada rodada é <b>uma hora</b>. Em cada hora, cada personagem faz <b>uma ação</b>. Fabricar ocupa 1 hora, mais 1 por objeto além do terceiro (quem fabrica fica ocupado nas horas seguintes).",
					"<b>Objetos à vista:</b> no começo da noite, só uma parte da oficina está à vista (padrão: 1 objeto do gabarito de cada amigo e mais 6 sorteados). O resto está soterrado e só vira presente depois de <i>Vasculhar os escombros</i>.",
					"À meia-noite os amigos batem à porta: amigo sem presente pronto fica sem presente. Os presentes prontos vão para a entrega (fabricação + entrega precisam somar 80).",
					efeitoHayd) +
					`<ol>${CONTRATEMPOS.map(([, n, t]) => `<li><b>${n}.</b> ${t}</li>`).join("")}</ol>` +
					p("Macros: <i>Gatal · A Oficina (perigo complexo)</i> para as horas, os contratempos e as ações de apoio; <i>Gatal · Oficina de Gatal</i> para fabricar, ajudar e entregar. Com o T20 Hayd GMTools, a ficha já abre no Monitor de perigos."),
				actions: acoesHayd.map((a) => `<p><strong>${a.nome} (${a.testeTexto})</strong> ${a.texto}</p>`).join("")
			}
		}
	});
	for (const [k, a] of Object.entries(AMIGOS)) {
		atores[k] = await criarNPC({
			name: a.nome,
			tokenName: a.nome.split(",")[0],
			role: `amigo_${k}`,
			link: true,
			disposition: 1,
			img: `${ARTE}/retratos/${k}.webp`,
			token: `${ARTE}/tokens/${k}.webp`,
			nd: 20,
			cd: 40,
			tipo: "esp",
			papel: "special",
			atr: { for: 5, des: 5, con: 5, int: 5, sab: 5, car: 5 },
			pv: 999,
			def: 50,
			bio: p(`<b>O que Garbin sabe:</b> ${a.perfil}`,
				`<b>Verdade:</b> é <b>${a.deus}</b> disfarçada(o). Interprete como um mortal extremamente excêntrico, sem raça definida, com roupas, maneirismos e postura muito parecidos com a representação normal da divindade, mas não idênticos.`,
				"Chega à meia-noite em ponto, junto com os outros cinco. Ficha só para ter um token: não é para lutar.")
		});
	}

	/* ------------------------------------------------------------------ */
	/* 4. Itens: os presentes dos amigos                                    */
	/* ------------------------------------------------------------------ */
	const itemDoc = (d) => ({ ...d, folder: pasta.Item, flags: d.flags ?? FLAGS() });
	const consumivel = (role, name, img, html, usos) => itemDoc({
		name, type: "consumivel", img, flags: FLAGS(role),
		system: { description: { value: html }, qtd: usos, preco: 0, peso: 0, espacos: 0.5, tipo: "", subtipo: "" }
	});
	const PRESENTES = {
		flauta: consumivel("presente_flauta", "Flauta Animalizante", `${T20I}/itens/gerais/flauta-mistica.webp`,
			p("<b>Presente de Halinn.</b> Uma flauta que faz uma criatura qualquer passar a se comportar, em termos de regras, como do tipo <b>animal</b> durante uma cena. Por exemplo, um lefeu fica vulnerável a habilidades contra animais.",
				"Não funciona contra criaturas com ND maior que o nível de quem toca. <b>Um uso.</b>"), 1),
		balanca: consumivel("presente_balanca", "Balança Moral", `${T20I}/magias/circulo-da-justica.webp`,
			p("<b>Presente de Yrma.</b> Uma pequena balança que, quando consultada, mostra o rumo mais bondoso e justo numa decisão: o que mais beneficia o bem comum e menos causa dano. Essencialmente, um juiz moral infalível. <b>Um uso.</b>"), 1),
		alev: consumivel("presente_alev", "Alev, a Vela de Escuridão", `${T20I}/magias/escuridao.webp`,
			p("<b>Presente de Berent.</b> Uma vela que causa escuridão em vez de luz. <b>Cinco usos</b>, cada um dura no máximo uma hora (a quantidade conta os usos)."), 5),
		copo: consumivel("presente_copo", "Copo de Ar", `${T20I}/magias/controlar-agua.webp`,
			p("<b>Presente de Enoa.</b> Literalmente um copo de ar. Quem \"bebe\" dele pode respirar sob a água. <b>Cinco usos</b>, cada um dura no máximo uma hora (a quantidade conta os usos)."), 5),
		truque: consumivel("presente_truque", "Truque na Mágica", `${T20I}/magias/criar-ilusao.webp`,
			p("<b>Presente de Nan.</b> Um papel dobrado com um \"truque divertido para enganar seus amigos\". Permite que um conjurador arcano \"modifique\" uma magia arcana para que ela seja de outra escola: aprender uma magia que normalmente não poderia, receber uma magia adicional pela sua escola, somar bônus de uma escola na magia etc. <b>Um uso.</b>"), 1),
		criadora: itemDoc({
			name: "Criadora de Meios",
			type: "arma",
			img: `${T20I}/itens/equipamentos/alabarda.webp`,
			flags: { world: { fdt: TAG, fdtRole: "presente_criadora", fdtUsos: 3 } },
			system: {
				description: { value: p("<b>Presente de Larsen.</b> Uma alabarda que permite <b>rolar de novo três testes</b>. Cada uso faz uma parte dela se desintegrar: o martelo, a ponta de lança, o machado.",
					"Use a macro <i>Gatal · Usar Presente de Gatal</i> com o token do portador selecionado: ela conta as rerrolagens e desfaz a arma no fim.") },
				equipado: 0, qtd: 1, peso: 6, espacos: 2, preco: 0,
				criticoM: 20, criticoX: 3, alcance: "", proficiencia: "marcial", proposito: "corpo-a-corpo", empunhadura: "duas",
				propriedades: { alongada: true, alo: true, duasMaos: true },
				rolls: [
					{ name: "Ataque", key: "ataque0", type: "ataque", parts: [["1d20", "", ""], ["luta", "", ""], ["0", "", ""]], versatil: "", adaptavel: "" },
					{ name: "Dano", key: "dano1", type: "dano", parts: [["1d10", "corte", ""], ["@for", "", ""]], versatil: "", adaptavel: "" }
				]
			}
		})
	};
	const itensCriados = await Item.createDocuments(Object.values(PRESENTES));
	const itemPorRole = (r) => itensCriados.find((i) => i.getFlag("world", "fdtRole") === r);

	/* ------------------------------------------------------------------ */
	/* 5. Tabelas                                                           */
	/* ------------------------------------------------------------------ */
	const tabelaObjetos = await RollTable.create({
		name: "Matérias-primas para Presentes",
		img: "icons/svg/item-bag.svg",
		folder: pasta.RollTable,
		flags: FLAGS("objetosGatal"),
		formula: "1d100",
		replacement: true,
		displayRoll: true,
		description: "Tudo o que sobrou inteiro na oficina de Garbin. Só estes objetos podem virar presentes (os amigos reconhecem materiais de fora). Cada presente usa no mínimo três.",
		results: OBJETOS.map((name, i) => ({ type: "text", range: [i + 1, i + 1], weight: 1, name: `${i + 1}. ${name}`, description: "" }))
	});
	const tabelaContratempos = await RollTable.create({
		name: "Contratempos da Oficina",
		img: `${ARTE}/oficina-contratempos.webp`,
		folder: pasta.RollTable,
		flags: FLAGS("contratemposGatal"),
		formula: "1d6",
		replacement: true,
		displayRoll: true,
		description: "Perigo complexo A Oficina de Gatal: role no início de cada hora (19h, 20h, 21h, 22h e 23h).",
		results: CONTRATEMPOS.map(([, nome, txt], i) => ({ type: "text", range: [i + 1, i + 1], weight: 1, name: nome, description: txt }))
	});
	const tabelaGarbin = await RollTable.create({
		name: "Garbin Agora Parece...",
		img: `${T20I}/racas/hynne.webp`,
		folder: pasta.RollTable,
		flags: FLAGS("garbinGatal"),
		formula: `1d${GARBIN.length}`,
		replacement: true,
		displayRoll: true,
		description: "A cada olhar, Garbin é de outra raça. A macro Garbin Muda de Novo segue a ordem do livro; esta tabela é para sortear.",
		results: GARBIN.map(([, txt], i) => ({ type: "text", range: [i + 1, i + 1], weight: 1, name: txt, description: "" }))
	});

	/* ------------------------------------------------------------------ */
	/* 6. Macros                                                            */
	/* ------------------------------------------------------------------ */
	async function macroOficina(D) {
		const ESTADO = "fdtGatal";
		const est = foundry.utils.deepClone(game.user.getFlag("world", ESTADO) ?? {});
		est.horas ??= {};
		est.usados ??= [];
		est.quebrados ??= [];
		est.presentes ??= {};
		const hora = () => 19 + Math.max(0, ...Object.values(est.horas));
		const tokens = canvas.tokens.controlled.filter((t) => t.actor);
		const opAmigo = Object.entries(D.amigos).map(([k, a]) => {
			const pr = est.presentes[k];
			const st = pr?.entregue ? (pr.agradou ? " · agradado" : " · entregue") : pr?.valor ? ` · pronto (${pr.valor})` : pr?.falhas ? ` · ${pr.falhas} falha(s)` : "";
			return `<option value="${k}">${a.nome}${st}</option>`;
		}).join("");
		const opPer = Object.entries(D.pericias).map(([k, n]) => `<option value="${k}">${n}</option>`).join("");
		const res = await foundry.applications.api.DialogV2.prompt({
			window: { title: "Oficina de Gatal" },
			position: { width: 520 },
			content: `
				<p>São <b>${hora() >= 24 ? "meia-noite" : `${hora()}h`}</b> (faltam ${Math.max(0, 24 - hora())}h no relógio de quem mais trabalhou). Objetos usados: ${est.usados.length}; quebrados: ${est.quebrados.length}.</p>
				<div class="form-group"><label>Ação</label><select name="acao">
					<option value="fabricar">Fabricar um presente (artesão = 1º token selecionado; os outros ajudam)</option>
					<option value="entregar">Entregar um presente (quem entrega = 1º token; os outros ajudam)</option>
					<option value="inspiracao">Inspiração: sortear 3 objetos ainda disponíveis</option>
					<option value="lista">Listar objetos disponíveis (para o Mestre)</option>
					<option value="relogio">Ver o relógio e o estado dos presentes</option>
					<option value="zerar">Recomeçar a noite (zerar tudo)</option></select></div>
				<div class="form-group"><label>Amigo</label><select name="amigo">${opAmigo}</select></div>
				<div class="form-group"><label>Objetos (números da lista, ex.: 3, 17, 45)</label><input type="text" name="objetos" value=""></div>
				<div class="form-group"><label>Perícia</label><select name="per">${opPer}</select></div>
				<div class="form-group"><label>Horas extras de ajuda (por ajudante)</label><input type="number" name="horasAjuda" value="0" min="0"></div>
				<div class="form-group"><label>Horas extras do artesão (ajuda a si mesmo)</label><input type="number" name="horasSi" value="0" min="0"></div>
				<div class="form-group"><label>Entrega: o presente combina com o amigo (+5)</label><input type="checkbox" name="combina"></div>
				<div class="form-group"><label>Entrega: muito espírito gatalino (+5)</label><input type="checkbox" name="espirito"></div>
				<div class="form-group"><label>Entrega: preparo especial, embrulho, meia, festa (+5)</label><input type="checkbox" name="embrulho"></div>
				<div class="form-group"><label>Outro bônus (magias, habilidades)</label><input type="number" name="mod" value="0"></div>`,
			ok: { label: "Aplicar", callback: (ev, button) => Object.fromEntries(new FormData(button.form)) }
		});
		if (!res) return;
		const rolls = [];
		const whisper = ChatMessage.getWhisperRecipients("GM");
		const bonus = (a, k) => {
			if (k === "ofic") return Math.max(0, ...Object.entries(a.system.pericias ?? {}).filter(([kk]) => kk.startsWith("ofi")).map(([, v]) => Number(v?.value) || 0));
			return Number(a.system.pericias?.[k]?.value) || 0;
		};
		// "ofic" = o melhor Ofício do personagem
		const chave = (a, k) => (k === "ofic" ? Object.entries(a.system.pericias ?? {}).filter(([kk]) => kk.startsWith("ofi")).sort((x, y) => (Number(y[1]?.value) || 0) - (Number(x[1]?.value) || 0))[0]?.[0] ?? k : k);
		const teste = (a, k, o = {}) => (a.system.pericias?.[chave(a, k)] ? fdtTeste(a, chave(a, k), o) : new Roll(`1d20 + ${bonus(a, k)} + ${Number(o.extra) || 0}`).evaluate());
		const ajuda = async (a, k) => {
			const r = await teste(a, k, { cd: 10, titulo: "Especial de Gatal: ajudar", motivo: "CD 10 dá +1; cada 10 acima, +1 a mais." });
			rolls.push(r);
			const b = r.total >= 10 ? 1 + Math.floor((r.total - 10) / 10) : 0;
			return { total: r.total, b };
		};
		est.perigo ??= {};
		const sumidos = est.perigo.sumidos ?? [];
		// Perigo complexo: só os objetos à vista (o resto está soterrado até alguém vasculhar). Sem o perigo, todos.
		const visiveis = est.perigo.visiveis;
		const soterrado = (n) => Array.isArray(visiveis) && !visiveis.includes(n);
		const disponiveis = () => D.objetos.map((o, i) => i + 1).filter((n) => !est.usados.includes(n) && !est.quebrados.includes(n) && !sumidos.includes(n) && !soterrado(n));
		const amigo = D.amigos[res.amigo];
		let html = "";
		if (res.acao === "zerar") { await game.user.unsetFlag("world", ESTADO); return ui.notifications.info("A noite de Gatal recomeçou: 19h, oficina cheia de objetos."); }
		if (res.acao === "lista") {
			html = `<h3>Objetos disponíveis (${disponiveis().length})</h3><p style="font-size:0.85em">${disponiveis().map((n) => `${n}. ${D.objetos[n - 1]}`).join(" · ")}</p>`;
			return ChatMessage.create({ content: html, whisper });
		}
		if (res.acao === "inspiracao") {
			const d = disponiveis();
			const sorteio = [];
			while (sorteio.length < 3 && sorteio.length < d.length) {
				const r = await new Roll(`1d${d.length}`).evaluate();
				const n = d[r.total - 1];
				if (!sorteio.includes(n)) sorteio.push(n);
			}
			return ChatMessage.create({ content: `<h3>Inspiração gatalina</h3><p>No meio da bagunça, alguém tropeça em:</p><ul>${sorteio.map((n) => `<li>${n}. ${D.objetos[n - 1]}</li>`).join("")}</ul>` });
		}
		if (res.acao === "relogio") {
			html = `<h3>Oficina de Garbin · ${hora() >= 24 ? "meia-noite!" : `${hora()}h`}</h3><ul>${Object.entries(est.horas).map(([n, h]) => `<li>${n}: ${h}h trabalhadas</li>`).join("") || "<li>Ninguém trabalhou ainda.</li>"}</ul><ul>`;
			for (const [k, a] of Object.entries(D.amigos)) {
				const pr = est.presentes[k];
				html += `<li><b>${a.nome}</b>: ${pr?.valor ? `pronto (fabricação ${pr.valor}, objetos ${pr.objetos.join(", ")})` : "ainda sem presente"}${pr?.entregue ? (pr.agradou ? " · ✔️ agradou" : " · entregue, não agradou") : ""}</li>`;
			}
			return ChatMessage.create({ content: html + "</ul>", whisper });
		}
		const a = tokens[0]?.actor;
		if (!a) return ui.notifications.warn("Selecione o token de quem faz o teste (e os de quem ajuda).");
		const ajudantes = tokens.slice(1).map((t) => t.actor);
		const pr = (est.presentes[res.amigo] ??= { objetos: [], falhas: 0, valor: null, entregue: false, agradou: null });

		if (res.acao === "fabricar") {
			if (pr.valor) return ui.notifications.warn(`O presente de ${amigo.nome} já está pronto (${pr.valor}).`);
			const nums = [...new Set(String(res.objetos).split(/[^0-9]+/).filter(Boolean).map(Number))];
			const invalidos = nums.filter((n) => n < 1 || n > 100);
			const indisponiveis = nums.filter((n) => est.usados.includes(n) || est.quebrados.includes(n) || sumidos.includes(n));
			if (invalidos.length || indisponiveis.length) return ui.notifications.warn(`Objetos inválidos ou já usados/quebrados: ${[...invalidos, ...indisponiveis].join(", ")}.`);
			const enterrados = nums.filter(soterrado);
			if (enterrados.length) return ui.notifications.warn(`Ainda soterrados nos escombros (alguém precisa vasculhar): ${enterrados.join(", ")}.`);
			if (nums.length < 3) return ui.notifications.warn("Cada presente precisa de no mínimo três objetos (senão parece achado no lixo).");
			const extras = nums.length - 3;
			const cd = 25 + 2 * extras;
			const tempo = 1 + extras;
			const horasSi = Math.max(0, Number(res.horasSi) || 0);
			const horasAjuda = Math.max(0, Number(res.horasAjuda) || 0);
			const sobra = 5 - (est.horas[a.name] ?? 0);
			if (tempo + horasSi > sobra) return ui.notifications.warn(`${a.name} só tem ${Math.max(0, sobra)}h até a meia-noite; este presente pede ${tempo + horasSi}h.`);
			const semTempo = ajudantes.filter((h) => tempo + horasAjuda > 5 - (est.horas[h.name] ?? 0)).map((h) => h.name);
			let somaAjuda = 0;
			const notas = [];
			for (let i = 0; i < horasSi; i++) { const x = await ajuda(a, res.per); somaAjuda += x.b; notas.push(`${a.name} (hora extra) ${x.total} → +${x.b}`); }
			for (const h of ajudantes) for (let i = 0; i < 1 + horasAjuda; i++) { const x = await ajuda(h, res.per); somaAjuda += x.b; notas.push(`${h.name} ${x.total} → +${x.b}`); }
			// Perigo complexo: contratempos e conselhos desta hora.
			const pg = est.perigo;
			const modPerigo = [];
			if ((pg.frio ?? []).includes(a.name)) modPerigo.push(["nevasca", -2]);
			if (pg.ferramenta === a.name) modPerigo.push(["ferramenta quebrada", -5]);
			if (pg.espirito) modPerigo.push(["espírito gatalino", 2]);
			if ((pg.conselho ?? []).includes(a.name)) { modPerigo.push(["conselho de Garbin", 2]); pg.conselho = pg.conselho.filter((n) => n !== a.name); }
			const somaPerigo = modPerigo.reduce((t, [, v]) => t + v, 0);
			if (modPerigo.length) notas.push(`perigo: ${modPerigo.map(([n, v]) => `${n} ${v > 0 ? "+" : ""}${v}`).join(", ")}`);
			const r = await teste(a, res.per, { cd, extra: somaAjuda + somaPerigo + (Number(res.mod) || 0), titulo: `Fabricando o presente de ${amigo.nome}` });
			rolls.push(r);
			est.horas[a.name] = (est.horas[a.name] ?? 0) + tempo + horasSi;
			for (const h of ajudantes) est.horas[h.name] = (est.horas[h.name] ?? 0) + tempo + horasAjuda;
			if (semTempo.length) notas.push(`sem tempo de sobra: ${semTempo.join(", ")} (o Mestre decide se a ajuda vale)`);
			html = `<h3>Fabricando o presente de ${amigo.nome}</h3><p>Objetos: ${nums.map((n) => `${n}. ${D.objetos[n - 1]}`).join("; ")}.</p>
				<p>${D.pericias[res.per]}: <b>${r.total}</b> contra CD ${cd}${notas.length ? ` (${somaAjuda ? `ajuda +${somaAjuda}: ` : ""}${notas.join("; ")})` : ""}. Leva ${tempo}h.</p>`;
			if (r.total >= cd) {
				pr.valor = r.total;
				pr.objetos = nums;
				est.usados.push(...nums);
				html += `<p>✔️ <b>Presente pronto!</b> Anotem o valor: <b>${r.total}</b>. Na entrega, cada objeto além do terceiro vale +5.</p>`;
			} else {
				pr.falhas++;
				const falhaPor = cd - r.total;
				if (falhaPor >= 5) { est.quebrados.push(...nums); html += `<p>❌ Falha por ${falhaPor}: <b>todos os objetos se estragam</b>.</p>`; }
				else if (pr.falhas >= 2) {
					const q = await new Roll(`1d${nums.length}`).evaluate();
					const n = nums[q.total - 1];
					est.quebrados.push(n);
					html += `<p>❌ Segunda falha neste presente: <b>${n}. ${D.objetos[n - 1]}</b> se estraga.</p>`;
				} else html += "<p>❌ Não ficou bom, mas nada se estragou. Tentem de novo.</p>";
			}
			if (hora() >= 24) html += "<p><b>Ding, dong... É meia-noite!</b> Batem à porta: os seis amigos chegaram ao mesmo tempo.</p>";
			else html += `<p style="font-size:0.85em">Relógio: ${hora()}h.</p>`;
		}

		if (res.acao === "entregar") {
			if (!pr.valor) return ui.notifications.warn(`Ainda não há presente pronto para ${amigo.nome}.`);
			if (pr.entregue) return ui.notifications.warn(`O presente de ${amigo.nome} já foi entregue.`);
			let somaAjuda = 0;
			const notas = [];
			for (const h of ajudantes) { const x = await ajuda(h, res.per); somaAjuda += x.b; notas.push(`${h.name} ${x.total} → +${x.b}`); }
			const extras = Math.max(0, pr.objetos.length - 3);
			// Estudar a lista e Embrulhar (perigo complexo) já marcam os bônus no presente.
			// Gabarito: 2 ou mais objetos de que o amigo gosta (ou a caixa marcada pelo Mestre).
			const doGabarito = pr.objetos.filter((n) => (amigo.gosta ?? []).includes(n)).length;
			const combina = res.combina || pr.combina || doGabarito >= 2;
			const embrulho = res.embrulho || pr.embrulho;
			const fixos = 5 * extras + (combina ? 5 : 0) + (res.espirito ? 5 : 0) + (embrulho ? 5 : 0);
			const r = await teste(a, res.per, { extra: fixos + somaAjuda + (Number(res.mod) || 0), titulo: `Entregando o presente de ${amigo.nome.split(",")[0]}`, motivo: `Fabricação ${pr.valor} + entrega precisa somar 80.` });
			rolls.push(r);
			const soma = pr.valor + r.total;
			pr.entregue = true;
			pr.agradou = soma >= 80;
			html = `<h3>Feliz Gatal, ${amigo.nome.split(",")[0]}!</h3><p>${a.name} entrega o presente. ${D.pericias[res.per]} <b>${r.total}</b> (bônus +${fixos}${extras ? `, ${extras} objeto(s) extra` : ""}${somaAjuda ? `, ajuda +${somaAjuda}` : ""}). Fabricação ${pr.valor} + entrega ${r.total} = <b>${soma}</b> (precisa de 80).</p>`;
			if (pr.agradou) {
				const chave = D.amigos[res.amigo].presente;
				const modelo = game.items.find((i) => i.getFlag("world", "fdtRole") === `presente_${chave}`);
				if (modelo) {
					const dados = modelo.toObject();
					delete dados._id;
					await a.createEmbeddedDocuments("Item", [dados]);
				}
				html += `<p>✔️ <b>${amigo.nome.split(",")[0]} adorou!</b> E retribui com um presente: <b>${D.nomesPresentes[chave]}</b> (já na ficha de ${a.name}).</p>`;
			} else html += `<p>❌ ${amigo.nome.split(",")[0]} agradece com educação, mas não parece tocado pelo espírito gatalino.</p>`;
			await ChatMessage.create({ content: `<p class="secret"><b>Para o Mestre:</b> ${amigo.nome} é <b>${amigo.deus}</b>.</p>`, whisper });
			const todos = Object.keys(D.amigos).every((k) => est.presentes[k]?.entregue);
			if (todos) html += "<p>Os seis amigos se despedem. Quando a porta se fecha, Garbin não está mais ali... Um barulho no telhado! Pela janela, um <b>gato preto</b> voa pelo céu nevado, carregando um saco cor-de-rosa cheio de presentes.</p>";
		}
		await game.user.setFlag("world", ESTADO, est);
		ChatMessage.create({ content: html, rolls });
	}

	async function macroPerigo(D) {
		const ESTADO = "fdtGatal";
		const est = foundry.utils.deepClone(game.user.getFlag("world", ESTADO) ?? {});
		est.usados ??= [];
		est.quebrados ??= [];
		est.presentes ??= {};
		const pg = (est.perigo ??= {});
		pg.hora ??= 0;
		pg.sumidos ??= [];
		pg.frio ??= [];
		pg.conselho ??= [];
		const relogio = (h) => (h >= 5 ? "meia-noite" : `${19 + h}h`);
		const prontos = Object.keys(D.amigos).filter((k) => est.presentes[k]?.valor).length;
		const opAmigo = Object.entries(D.amigos).map(([k, a]) => `<option value="${k}">${a.nome}${est.presentes[k]?.valor ? " · pronto" : ""}${est.presentes[k]?.combina ? " · combina" : ""}${est.presentes[k]?.embrulho ? " · embrulhado" : ""}</option>`).join("");
		const opPer = Object.entries(D.pericias).map(([k, n]) => `<option value="${k}">${n}</option>`).join("");
		const contra = pg.evento ? D.contratempos.find(([k]) => k === pg.evento)?.[1] : "nenhum";
		const res = await foundry.applications.api.DialogV2.prompt({
			window: { title: "A Oficina de Gatal (perigo complexo, ND 3)" },
			position: { width: 520 },
			content: `
				<p>${pg.hora === 0 ? "A noite ainda não começou (19h)." : `Hora <b>${Math.min(pg.hora, 5)} de 5</b> (${relogio(pg.hora - 1)} às ${relogio(pg.hora)}). Contratempo: <b>${contra}</b>.`} Presentes prontos: <b>${prontos}/6</b>.${pg.sumidos.length ? ` Objetos sumidos: ${pg.sumidos.length}.` : ""}${pg.janela ? " Janela tapada." : ""}</p>
				<div class="form-group"><label>O que fazer</label><select name="acao">
					<option value="hora">Começar a próxima hora (rola o contratempo)</option>
					${Object.entries(D.acoes).map(([k, [n, , cd]]) => `<option value="${k}">${n} (CD ${cd})</option>`).join("")}
					<option value="estado">Ver o estado da noite (para o Mestre)</option>
					<option value="zerar">Recomeçar o perigo (zera horas e contratempos)</option></select></div>
				<div class="form-group"><label>Amigo (estudar, embrulhar)</label><select name="amigo">${opAmigo}</select></div>
				<div class="form-group"><label>Perícia (vazio = a primeira da ação)</label><select name="per"><option value="">a da ação</option>${opPer}</select></div>
				<div class="form-group"><label>Objeto (número, para salvar)</label><input type="number" name="objeto" min="1" max="100"></div>
				<div class="form-group"><label>1ª hora: objetos à vista do gabarito, por amigo</label><input type="number" name="porAmigo" value="1" min="0" max="7"></div>
				<div class="form-group"><label>1ª hora: outros objetos à vista (sorteados)</label><input type="number" name="soltos" value="6" min="0" max="94"></div>
				<p style="font-size:0.85em">Começar a hora: selecione todos os personagens na oficina. Ações: selecione quem age. Fabricar, ajudar e entregar ficam na macro <i>Gatal · Oficina de Gatal</i>, que já soma os contratempos e os conselhos.</p>`,
			ok: { label: "OK", callback: (ev, button) => Object.fromEntries(new FormData(button.form)) }
		});
		if (!res) return;
		const whisper = ChatMessage.getWhisperRecipients("GM");
		const fora = (n) => est.usados.includes(n) || est.quebrados.includes(n);
		const soterrados = () => D.objetos.map((o, i) => i + 1).filter((n) => !fora(n) && !(pg.visiveis ?? []).includes(n) && !pg.sumidos.includes(n));
		const sortear = async (lista, qtd) => {
			const pool = [...lista];
			const saida = [];
			while (saida.length < qtd && pool.length) {
				const q = await new Roll(`1d${pool.length}`).evaluate();
				saida.push(pool.splice(q.total - 1, 1)[0]);
			}
			return saida;
		};
		const nomeObj = (n) => `${n}. ${D.objetos[n - 1]}`;
		const salvar = async () => {
			await game.user.setFlag("world", ESTADO, est);
		};
		if (res.acao === "zerar") {
			est.perigo = {};
			await game.user.setFlag("world", ESTADO, est);
			return ui.notifications.info("Perigo da Oficina recomeçado: 19h, nenhum contratempo. Presentes e objetos ficam como estão (zere a noite inteira na Oficina de Gatal).");
		}
		if (res.acao === "estado") {
			const sum = pg.sumidos.map((n) => `${n}. ${D.objetos[n - 1]}`).join("; ") || "nenhum";
			const html = `<h3>A Oficina de Gatal · ${pg.hora ? relogio(pg.hora) : "19h"}</h3><ul>
				<li>Contratempo da hora: ${contra}${pg.ferramenta ? ` (ferramenta de ${pg.ferramenta})` : ""}${pg.frio.length ? ` (com frio: ${pg.frio.join(", ")})` : ""}</li>
				<li>Conselho de Garbin guardado: ${pg.conselho.join(", ") || "ninguém"}</li>
				<li>Objetos sumidos: ${sum}</li>
				<li>À vista para fabricar: ${Array.isArray(pg.visiveis) ? pg.visiveis.filter((n) => !fora(n) && !pg.sumidos.includes(n)).map(nomeObj).join("; ") || "nada" : "todos (o perigo ainda não começou)"}</li>
				<li>Presentes prontos: ${prontos}/6</li></ul>`;
			return ChatMessage.create({ content: html, whisper });
		}
		const rolls = [];
		const tokens = canvas.tokens.controlled.filter((t) => t.actor);
		const melhorOficio = (a) => Object.entries(a.system.pericias ?? {}).filter(([k]) => k.startsWith("ofi")).sort((x, y) => (Number(y[1]?.value) || 0) - (Number(x[1]?.value) || 0))[0]?.[0];
		const chave = (a, k) => (k === "ofic" ? melhorOficio(a) ?? "ofic" : k);
		const nomePer = (k) => D.pericias[k] ?? k;

		if (res.acao === "hora") {
			if (pg.hora >= 5) return ChatMessage.create({ content: "<p><b>Ding, dong... É meia-noite!</b> Os seis amigos batem à porta. O perigo acabou: agora é a entrega (Oficina de Gatal › Entregar).</p>" });
			pg.hora += 1;
			Object.assign(pg, { evento: "", ferramenta: "", frio: [], espirito: false });
			let pilha = "";
			if (!Array.isArray(pg.visiveis)) {
				// Início da noite: só uma parte da oficina está à vista; o resto está soterrado.
				const porAmigo = Math.max(0, Number(res.porAmigo) || 0);
				const vis = [];
				for (const a of Object.values(D.amigos)) vis.push(...await sortear((a.gosta ?? []).filter((n) => !fora(n) && !vis.includes(n)), porAmigo));
				const resto = D.objetos.map((o, i) => i + 1).filter((n) => !fora(n) && !vis.includes(n));
				vis.push(...await sortear(resto, Math.max(0, Number(res.soltos) || 0)));
				pg.visiveis = vis.sort((x, y) => x - y);
				pilha = `<p><b>O que está à vista na oficina</b> (o resto está soterrado: use <i>Vasculhar os escombros</i>):</p><ul>${pg.visiveis.map((n) => `<li>${nomeObj(n)}</li>`).join("")}</ul>`;
			}
			const r = await new Roll("1d6").evaluate();
			rolls.push(r);
			let [k, nome, txt] = D.contratempos[r.total - 1];
			if (k === "nevasca" && pg.janela) [k, nome, txt] = D.contratempos.find(([c]) => c === "calmaria");
			pg.evento = k;
			let html = `<h3>A Oficina de Gatal · ${relogio(pg.hora - 1)} às ${relogio(pg.hora)}</h3><p>Hora <b>${pg.hora} de 5</b>. Presentes prontos: ${prontos}/6.</p>${pilha}<p><b>${r.total}. ${nome}.</b> ${txt}</p>`;
			if (k === "nevasca" && tokens.length) {
				const testes = await fdtTestes(tokens.map((t) => ({ ator: t.actor, pericia: "fort", cd: 15, titulo: "Nevasca pela janela quebrada", falha: "–2 nos testes desta hora." })));
				rolls.push(...testes);
				tokens.forEach((t, i) => { if (testes[i].total < 15) pg.frio.push(t.actor.name); });
				html += `<p>${pg.frio.length ? `Com frio (–2 nesta hora): <b>${pg.frio.join(", ")}</b>.` : "Ninguém se abala com o frio."}</p>`;
			}
			if (k === "ferramenta" && tokens.length) {
				const q = await new Roll(`1d${tokens.length}`).evaluate();
				pg.ferramenta = tokens[q.total - 1].actor.name;
				html += `<p>A ferramenta que se parte é a de <b>${pg.ferramenta}</b> (–5 para fabricar nesta hora).</p>`;
			}
			if (k === "sumido") {
				const livres = (pg.visiveis ?? []).filter((n) => !fora(n) && !pg.sumidos.includes(n));
				if (livres.length) {
					const q = await new Roll(`1d${livres.length}`).evaluate();
					const n = livres[q.total - 1];
					pg.sumidos.push(n);
					html += `<p>Sumiu: <b>${n}. ${D.objetos[n - 1]}</b>.</p>`;
				}
			}
			if (k === "espirito") pg.espirito = true;
			if (pg.hora === 5) html += "<p><b>Última hora!</b> Quando ela acabar, é meia-noite e os amigos chegam.</p>";
			await salvar();
			return ChatMessage.create({ content: html, rolls });
		}

		const [nome, pericias, cd, efeito] = D.acoes[res.acao];
		const t = tokens[0];
		if (!t) return ui.notifications.warn("Selecione o token de quem age.");
		const a = t.actor;
		const amigo = D.amigos[res.amigo];
		const pr = (est.presentes[res.amigo] ??= { objetos: [], falhas: 0, valor: null, entregue: false, agradou: null });
		if (res.acao === "embrulhar" && !pr.valor) return ui.notifications.warn(`Ainda não há presente pronto para ${amigo.nome}.`);
		if (res.acao === "consertar" && !pg.ferramenta) return ui.notifications.warn("Nenhuma ferramenta quebrada nesta hora.");
		if (res.acao === "ouvir" && pg.evento !== "garbin") return ui.notifications.warn("Garbin só dá palpite quando o contratempo da hora é \"Garbin muda de novo\".");
		const num = Number(res.objeto);
		if (res.acao === "salvar" && !est.quebrados.includes(num)) return ui.notifications.warn(`Informe o número de um objeto estragado (${est.quebrados.join(", ") || "nenhum ainda"}).`);
		const per = res.per || pericias[0];
		const k = chave(a, per);
		const extra = (pg.frio.includes(a.name) ? -2 : 0) + (pg.espirito ? 2 : 0);
		// Sem a perícia (ex.: nenhum Ofício na ficha): teste sem treino pelo atributo, rolado aqui.
		const r = a.system.pericias?.[k]
			? await fdtTeste(a, k, { cd, extra, titulo: `Oficina de Gatal · ${nome}`, motivo: efeito })
			: await new Roll(`1d20 + ${Number(a.system.atributos?.int?.value) || 0} + ${extra}`).evaluate();
		rolls.push(r);
		const ok = r.total >= cd;
		let html = `<h3>Oficina de Gatal · ${nome}</h3><p>${a.name}: ${nomePer(per)} <b>${r.total}</b> contra CD ${cd}${extra ? ` (${extra > 0 ? "+" : ""}${extra} da hora)` : ""}. ${ok ? "✔️ Sucesso." : "❌ Falha."}</p>`;
		if (ok) {
			if (res.acao === "vasculhar") {
				const devolvidos = pg.sumidos.splice(0);
				const achados = await sortear(soterrados(), 3 + Math.floor((r.total - cd) / 5));
				pg.visiveis = [...new Set([...(pg.visiveis ?? []), ...achados])].sort((x, y) => x - y);
				html += `${devolvidos.length ? `<p>De volta: ${devolvidos.map((n) => `<b>${nomeObj(n)}</b>`).join("; ")}.</p>` : ""}<p>Dos escombros, ${a.name} tira (agora à vista para fabricar):</p><ul>${achados.map((n) => `<li>${nomeObj(n)}</li>`).join("") || "<li>nada: não sobrou nada soterrado.</li>"}</ul>`;
			}
			if (res.acao === "salvar") {
				est.quebrados = est.quebrados.filter((n) => n !== num);
				html += `<p><b>${num}. ${D.objetos[num - 1]}</b> tem conserto e volta para a pilha.</p>`;
			}
			if (res.acao === "estudar") {
				pr.estudado = true;
				const lista = (ns) => ns.map((n) => `${n}. ${D.objetos[n - 1]}`).join("; ");
				html += `<p>${a.name} lê e relê a lista de Garbin e começa a entender o que agradaria <b>${amigo.nome}</b>. O Mestre dá as dicas.</p>`;
				await ChatMessage.create({ content: `<p><b>Para o Mestre · gabarito de ${amigo.nome}</b> (dê dicas a ${a.name}, sem entregar a lista):</p><p>Gosta: ${lista(amigo.gosta ?? [])}.</p><p>Não gosta: ${lista(amigo.naoGosta ?? [])}.</p><p>O presente combina (+5) com 2 ou mais objetos de que ele gosta. Use bom senso com ideias criativas.</p>${r.total >= cd + 5 ? `<p>${a.name} passou por 5 ou mais: ${amigo.nome} lembra muito <b>${amigo.deus}</b>. Dê uma pista sem revelar.</p>` : ""}`, whisper });
			}
			if (res.acao === "embrulhar") {
				pr.embrulho = true;
				html += `<p>O presente de <b>${amigo.nome}</b> ganha laço de fita, meia ou o que a imaginação mandar: <b>preparo especial</b> (+5 na entrega).</p>`;
			}
			if (res.acao === "janela") {
				pg.janela = true;
				pg.frio = [];
				html += "<p>A janela está tapada: o frio desta hora acabou e a nevasca não volta a atrapalhar.</p>";
			}
			if (res.acao === "consertar") {
				html += `<p>A ferramenta de ${pg.ferramenta} está remendada: sem o –5 nesta hora.</p>`;
				pg.ferramenta = "";
			}
			if (res.acao === "ouvir") {
				if (!pg.conselho.includes(a.name)) pg.conselho.push(a.name);
				html += `<p>Garbin dá o conselho de quem já fez mil presentes: <b>+2 no próximo teste de fabricar</b> de ${a.name}.</p>`;
			}
		} else if (res.acao === "salvar" && r.total < cd - 5) html += "<p>Não tem jeito: esse objeto se foi de vez.</p>";
		html += `<p style="font-size:0.85em">${a.name} gastou esta hora (${relogio(Math.max(0, pg.hora - 1))}).</p>`;
		await salvar();
		ChatMessage.create({ content: html, rolls });
	}

	async function macroGarbin(D) {
		const ESTADO = "fdtGatal";
		const i = game.user.getFlag("world", `${ESTADO}.garbin`) ?? 0;
		const [raca, txt] = D.garbin[i % D.garbin.length];
		const img = `systems/tormenta20/icons/racas/${raca}.webp`;
		const ator = game.actors.find((a) => a.getFlag("world", "fdtRole") === "garbin");
		if (ator) await ator.update({ img, "prototypeToken.texture.src": img });
		const tks = canvas.tokens.placeables.filter((t) => t.actor?.getFlag("world", "fdtRole") === "garbin");
		if (tks.length) await canvas.scene.updateEmbeddedDocuments("Token", tks.map((t) => ({ _id: t.id, "texture.src": img })));
		await game.user.setFlag("world", `${ESTADO}.garbin`, i + 1);
		ChatMessage.create({ content: `<p>Vocês olham de novo para Garbin. Engraçado... agora Garbin é <b>${txt}</b>. Ninguém parece achar isso estranho, muito menos ele mesmo.</p>` });
	}

	async function macroPerseguicao(D) {
		const ESTADO = "fdtGatal";
		const i = game.user.getFlag("world", `${ESTADO}.perseguicao`) ?? 0;
		const chaves = Object.keys(D.amigos);
		if (i >= chaves.length) return ChatMessage.create({ content: "<p>O rastro dos gnolls some de vez na neve. Mas, de algum jeito, a noite já foi salva: é Gatal.</p>" });
		const k = chaves[i];
		const a = D.amigos[k];
		const ini = Math.floor((i * 100) / 6) + 1;
		const fim = Math.floor(((i + 1) * 100) / 6);
		const objs = D.objetos.slice(ini - 1, fim).map((o, j) => `${ini + j}. ${o}`);
		await game.user.setFlag("world", `${ESTADO}.perseguicao`, i + 1);
		ChatMessage.create({ content: `<h3>No rastro dos gnolls (${i + 1}/6)</h3>
			<p>As pegadas parecem frescas, mas os gnolls estão sempre um pouco mais à frente. No caminho, vocês encontram <b>${a.nome}</b>: ${a.perfil}</p>
			<p><i>"Eu ia ganhar um presente de Gatal... mas destruíram a oficina do Garbin. Vou ficar sem nada este ano."</i></p>
			<p>Espalhados pela neve, objetos que os gnolls derrubaram na fuga: ${objs.join("; ")}.</p>
			<p style="font-size:0.85em">Contingência <b>Sem Espírito Gatalino</b>: os jogadores podem fabricar o presente ali mesmo (simplifique a fabricação se precisar) e entregar na hora com a <i>Oficina de Gatal</i>.</p>` });
	}

	async function macroUsar() {
		const tk = canvas.tokens.controlled.find((t) => t.actor);
		if (!tk) return ui.notifications.warn("Selecione o token de quem usa o presente.");
		const itens = tk.actor.items.filter((i) => (i.getFlag("world", "fdtRole") ?? "").startsWith("presente_"));
		if (!itens.length) return ui.notifications.warn(`${tk.name} não tem presentes de Gatal.`);
		const op = itens.map((i) => `<option value="${i.id}">${i.name}</option>`).join("");
		const res = await foundry.applications.api.DialogV2.prompt({
			window: { title: "Usar Presente de Gatal" },
			content: `<div class="form-group"><label>Presente</label><select name="item">${op}</select></div>`,
			ok: { label: "Usar", callback: (ev, button) => Object.fromEntries(new FormData(button.form)) }
		});
		if (!res) return;
		const item = tk.actor.items.get(res.item);
		const role = item.getFlag("world", "fdtRole");
		let html = `<h3>${item.name}</h3>`;
		if (role === "presente_criadora") {
			const usos = (item.getFlag("world", "fdtUsos") ?? 3) - 1;
			const parte = ["o machado", "a ponta de lança", "o martelo"][Math.max(0, usos)];
			html += `<p>${tk.name} rola de novo um teste. ${usos > 0 ? `<b>${parte[0].toUpperCase() + parte.slice(1)}</b> da alabarda se desfaz em purpurina. Restam ${usos} rerrolagem(ns).` : "A última parte se desintegra: <b>a Criadora de Meios acabou.</b>"}</p>`;
			if (usos > 0) await item.setFlag("world", "fdtUsos", usos);
			else await item.delete();
		} else {
			const qtd = (Number(item.system.qtd) || 1) - 1;
			const efeitos = {
				presente_flauta: "Uma criatura (ND até o nível de quem toca) passa a contar como <b>animal</b> por uma cena.",
				presente_balanca: "Os pratinhos se inclinam e mostram o rumo mais bondoso e justo.",
				presente_alev: "A vela acende... e espalha <b>escuridão</b> por até uma hora.",
				presente_copo: "Quem \"bebe\" do copo de ar respira sob a água por até uma hora.",
				presente_truque: "A magia arcana escolhida passa a contar como de outra escola."
			};
			html += `<p>${efeitos[role] ?? ""} ${qtd > 0 ? `Restam ${qtd} uso(s).` : "Foi o último uso."}</p>`;
			if (qtd > 0) await item.update({ "system.qtd": qtd });
			else await item.delete();
		}
		ChatMessage.create({ content: html });
	}

	/* Macro: monta a cena da Oficina de Garbin com o mapa do Cauê (grid, paredes, portas, luzes e notas do Mestre).
	 * O mapa original tem 770 × 1120 px com quadrados de 70 px (11 × 16); a imagem do módulo foi ampliada para
	 * 100 px por quadrado (1,5 m), e "k" converte as coordenadas traçadas no original. Confira no editor de
	 * paredes. A cena que já existe não é tocada, a não ser que o Mestre peça. */
	async function macroCenas() {
		const DIR = "modules/giriarpg-fim-dos-tempos/assets/arco1/especial-de-gatal/mapas";
		const TIPOS = {
			parede: { move: 20, sight: 20, light: 20, sound: 20 },
			porta: { move: 20, sight: 20, light: 20, sound: 20, door: 1, ds: 0 }
		};
		const LUZ = {
			vela: { bright: 1, dim: 3, color: "#ffb35c", alpha: 0.35, animation: { type: "torch", speed: 2, intensity: 2 } },
			lampiao: { bright: 2, dim: 5, color: "#ffc070", alpha: 0.4, animation: { type: "torch", speed: 2, intensity: 2 } }
		};
		const CENAS = [
			{
				id: "gatal-oficina", nome: "Gatal · Oficina de Garbin", arquivo: "oficina-de-gatal", w: 11, h: 16, k: 100 / 70, escuro: 0.6,
				paredes: [
					["parede", [70, 210, 70, 143, 702, 143, 702, 405, 485, 405, 485, 488]],
					["parede", [485, 702, 485, 775, 702, 775, 702, 1045, 212, 1045]],
					["porta", [212, 1045, 140, 1045]],
					["parede", [140, 1045, 70, 1045, 70, 282]],
					["porta", [70, 282, 70, 210]]
				],
				luzes: [["lampiao", 330, 265], ["vela", 160, 515], ["vela", 160, 790], ["vela", 600, 165], ["vela", 655, 880], ["vela", 360, 1005]],
				notas: [
					[415, 590, "Garbin caído no chão com 0 PV (Parte 1). Macro Gatal · Garbin Muda de Novo troca a raça e o token"],
					[560, 595, "Frente aberta da oficina: a nevasca entra por aqui e os seis amigos chegam à meia-noite (Parte 4)"],
					[175, 650, "Mesa comprida: a entrega dos presentes (Então É Gatal)"],
					[330, 300, "Bancada: tecidos, livros, alaúde e ferramentas (fabricação)"],
					[570, 360, "Engrenagens e caixotes: matéria-prima"],
					[660, 900, "Prateleira de enfeites: ovos pintados, papéis e bugigangas"],
					[420, 1005, "Bancada das engrenagens"],
					[300, 440, "Perigo complexo A Oficina de Gatal (ND 3): macro Gatal · A Oficina (perigo complexo). Objetos para fabricar: Gatal · Oficina de Gatal"]
				]
			}
		];

		// Miniatura (thumb) da cena: no v14 a imagem fica no nível (Level) e o Foundry não gera a miniatura sozinho.
		const gerarThumb = async (cena) => {
			try {
				const nivel = cena.levels?.contents?.[0];
				const t = await cena.createThumbnail(nivel ? { level: nivel } : {});
				if (t?.thumb) await cena.update({ thumb: t.thumb });
			} catch (e) {
				console.warn(`${cena.name}: miniatura não gerada`, e);
			}
		};
		const ids = new Set(CENAS.map((c) => c.id));
		const existentes = game.scenes.filter((s) => ids.has(s.getFlag("world", "fdtCena")));
		let recriar = false;
		if (existentes.length) {
			recriar = await foundry.applications.api.DialogV2.confirm({
				window: { title: "Gatal: cena da Oficina" },
				content: `<p>A cena da Oficina de Garbin já foi criada por esta macro.</p>
					<p><b>Sim</b> apaga a cena e cria de novo (tokens, paredes e ajustes feitos à mão nela se perdem).<br>
					<b>Não</b> mantém a que existe.</p>`
			});
			if (recriar) await Scene.deleteDocuments(existentes.map((s) => s.id));
		}
		const ja = new Set(recriar ? [] : existentes.map((s) => s.getFlag("world", "fdtCena")));
		const diario = game.journal.find((j) => j.name === "Arco 1 · Especial de Gatal");
		const criadas = [];
		const pulei = [];
		for (const c of CENAS) {
			if (ja.has(c.id)) {
				const velha = existentes.find((s) => s.getFlag("world", "fdtCena") === c.id);
				if (velha && !velha.thumb) await gerarThumb(velha);
				pulei.push(c.nome);
				continue;
			}
			const src = `${DIR}/${c.arquivo}.webp`;
			const W = c.w * 100;
			const H = c.h * 100;
			// A margem (padding) da cena desloca a imagem: o Foundry arredonda a margem para quadrados inteiros.
			const g = 100;
			const dx = Math.ceil((0.1 * W) / g) * g;
			const dy = Math.ceil((0.1 * H) / g) * g;
			const px = (v, max) => Math.min(max, Math.max(0, Math.round(v * c.k)));
			const walls = [];
			for (const [tipo, p] of c.paredes) {
				for (let i = 0; i + 3 < p.length; i += 2) walls.push({ c: [px(p[i], W) + dx, px(p[i + 1], H) + dy, px(p[i + 2], W) + dx, px(p[i + 3], H) + dy], ...TIPOS[tipo] });
			}
			const cena = await Scene.create({
				name: c.nome,
				navigation: false,
				width: W,
				height: H,
				padding: 0.1,
				backgroundColor: "#111111",
				grid: { type: 1, size: g, distance: 1.5, units: "m" },
				tokenVision: true,
				environment: { darknessLevel: c.escuro, globalLight: { enabled: false } },
				walls,
				lights: c.luzes.map(([t, x, y]) => ({ x: px(x, W) + dx, y: px(y, H) + dy, config: { ...LUZ[t] } })),
				notes: c.notas.map(([x, y, text]) => ({ x: px(x, W) + dx, y: px(y, H) + dy, text, entryId: diario?.id ?? null, iconSize: 32, texture: { src: "icons/svg/book.svg" } })),
				flags: { world: { fdtCena: c.id } }
			});
			// v14: a imagem fica no nível (Level) da cena. Sem níveis (versões antigas), vai em background.
			try {
				const niveis = cena.levels;
				if (niveis && niveis.size) await cena.updateEmbeddedDocuments("Level", [{ _id: niveis.contents[0].id, background: { src } }]);
				else if (niveis) await cena.createEmbeddedDocuments("Level", [{ name: "Térreo", elevation: { bottom: 0, top: 20 }, background: { src } }]);
				else await cena.update({ "background.src": src });
			} catch (e) {
				console.error(e);
				ui.notifications.warn(`${c.nome}: não consegui pôr a imagem sozinho. Escolha ${src} nas configurações da cena.`);
			}
			await gerarThumb(cena);
			criadas.push(cena);
		}
		const lista = criadas.map((s) => `<li>@UUID[${s.uuid}]{${s.name}}</li>`).join("");
		ChatMessage.create({
			whisper: [game.user.id],
			content: `<h3>Gatal · Cena da Oficina</h3>${criadas.length ? `<p>Criada:</p><ul>${lista}</ul>` : "<p>Nenhuma cena nova.</p>"}${pulei.length ? `<p>Já existia (não mexi): ${pulei.join(", ")}.</p>` : ""}<p style="font-size:0.85em">Grid de 1,5 m, paredes, duas portas (lateral e fundos), velas e notas do Mestre. A frente da oficina, para o pátio, fica aberta como no mapa. As paredes foram traçadas sobre a imagem: confira no editor de paredes antes da sessão.</p>`
		});
	}

	const PERICIAS = { ofic: "Ofício (o melhor)", dipl: "Diplomacia", enga: "Enganação", atua: "Atuação", nobr: "Nobreza", inti: "Intimidação", intu: "Intuição", conh: "Conhecimento", mist: "Misticismo", reli: "Religião", sobr: "Sobrevivência", ades: "Adestramento", cura: "Cura", ladi: "Ladinagem", atle: "Atletismo", acro: "Acrobacia", pont: "Pontaria", luta: "Luta", inve: "Investigação", perc: "Percepção", guer: "Guerra", furt: "Furtividade" };
	const NOMES_PRESENTES = { flauta: "Flauta Animalizante", balanca: "Balança Moral", alev: "Alev, a vela de escuridão", criadora: "Criadora de Meios", copo: "Copo de Ar", truque: "Truque na Mágica" };
	const macro = (name, img, fn, dados = null) => ({
		name,
		type: "script",
		img,
		folder: pasta.Macro,
		flags: FLAGS(),
		command: `// Fim dos Tempos · Arco 1 · Especial de Gatal · gerado por a1-especial-de-gatal.js\n${usaFdt(fn) ? FDT_TESTE : ""}${dados ? `const DADOS = ${JSON.stringify(dados)};\n` : ""}${chamar(fn, `(${codigo(fn)})(${dados ? "DADOS" : ""})`)}`
	});
	const macros = await Macro.createDocuments([
		macro("Gatal · Oficina de Gatal", "icons/svg/item-bag.svg", macroOficina, { amigos: AMIGOS, objetos: OBJETOS, pericias: PERICIAS, nomesPresentes: NOMES_PRESENTES }),
		macro("Gatal · A Oficina (perigo complexo)", `${ARTE}/oficina-contratempos.webp`, macroPerigo, { amigos: AMIGOS, objetos: OBJETOS, pericias: PERICIAS, contratempos: CONTRATEMPOS, acoes: ACOES_PERIGO }),
		macro("Gatal · Garbin Muda de Novo", `${T20I}/racas/hynne.webp`, macroGarbin, { garbin: GARBIN }),
		macro("Gatal · Perseguição aos Gnolls", `${T20I}/ameacas/gnoll.png`, macroPerseguicao, { amigos: AMIGOS, objetos: OBJETOS }),
		macro("Gatal · Usar Presente de Gatal", `${T20I}/itens/gerais/flauta-mistica.webp`, macroUsar),
		macro("Gatal · Montar cenas dos mapas", "icons/svg/house.svg", macroCenas)
	]);
	const linkMacro = (trecho) => {
		const m = macros.find((x) => x.name.includes(trecho));
		return m ? `@UUID[${m.uuid}]{${m.name}}` : trecho;
	};

	/* ------------------------------------------------------------------ */
	/* 7. Diário                                                            */
	/* ------------------------------------------------------------------ */
	const L = (d) => (d?.uuid ? `@UUID[${d.uuid}]{${d.name}}` : "");
	const pagina = (name, content, sort) => ({ name, type: "text", sort, text: { content, format: 1 } });
	const listaAmigos = Object.entries(AMIGOS).map(([k, a]) => `<li><b>${a.nome}.</b> ${a.perfil}</li>`).join("");

	await JournalEntry.create({
		name: "Arco 1 · Especial de Gatal",
		folder: pasta.JournalEntry,
		flags: FLAGS(),
		pages: [
			pagina("Guia do Mestre", `
				<h2>Resumo</h2>
				<p>Aventura de humor, <b>fora da cronologia</b> e quase apócrifa, sem nível definido. Ótima para as festas de fim de ano, quando ninguém tem tempo de preparar nada; outro jogador pode até mestrar. Decida se o que acontece aqui vale para o resto da campanha.</p>
				<p>Numa nevasca milagrosa, o grupo acha a oficina destruída de ${L(atores.garbin)}. Gnolls quebraram todos os presentes de Gatal. Faltam 5 horas para a meia-noite, quando seis amigos virão buscá-los. O grupo precisa fabricar seis presentes com as bugigangas que sobraram e entregá-los. Os amigos são deuses disfarçados; quem for agradado retribui com um presente mágico.</p>
				<p><b>Não há vilão.</b> O grupo resolve um problema, não destrói um inimigo.</p>
				<h2>Fases</h2>
				<ol>
					<li><b>Normalidade:</b> estrada, cair da noite, nevasca (não importa se é inverno ou se ali neva: é um milagre de Gatal, e eles estão despreparados). A cabana em estado deplorável e um velhinho no chão.</li>
					<li><b>Cancelaram o Gatal!</b> Garbin explica tudo: são 19h; à meia-noite em ponto os amigos batem à porta. Não adianta ir atrás dos gnolls.</li>
					<li><b>Ajudantes de Fada Madrinha:</b> a fabricação (regras na página própria).</li>
					<li><b>Então É Gatal:</b> a entrega, com teste social. Fabricação + entrega precisam somar <b>80</b>.</li>
					<li><b>Epílogo:</b> Garbin some; um gato preto voa com um saco cor-de-rosa.</li>
				</ol>
				<h2>Macros</h2>
				<ul>
					<li>${linkMacro("Oficina")}: o relógio de cada personagem, a fabricação (CD, ajudas, objetos estragados), a entrega com os bônus e os presentes de volta direto na ficha.</li>
					<li>${linkMacro("perigo complexo")}: a fabricação como perigo complexo (ND 3): as cinco horas, os contratempos e as ações de apoio. Ficha: ${L(atores.perigo)}.</li>
					<li>${linkMacro("Garbin")}: a cada uso, Garbin é de outra raça (e o token muda).</li>
					<li>${linkMacro("Perseguição")}: a contingência Sem Espírito Gatalino.</li>
					<li>${linkMacro("Usar")}: gasta os usos dos presentes (e a alabarda que se desfaz).</li>
					<li>${linkMacro("Montar cenas")}: cria a cena da Oficina de Garbin com o mapa, as paredes, as portas, as velas e as notas do Mestre.</li>
				</ul>
				<h2>Tabelas</h2>
				<p>${L(tabelaObjetos)} (a lista dos 100 objetos) e ${L(tabelaGarbin)}.</p>`, 100),
			pagina("Handout · Ajudantes de Fada Madrinha", `
				<blockquote>
				<p><i>Era véspera de Gatal<br>E pelo meio da estrada<br>Vinham cinco aventureiros<br>Um trog de cara amarrada</i></p>
				<p><i>O vento soprava forte<br>A neve caía amiúde<br>Se não achassem abrigo,<br>Fariam teste de Fortitude</i></p>
				<p><i>Precisavam de oito horas<br>De descanso sem combate<br>Notaram uma cabana<br>A oficina de um mascate</i></p>
				<p><i>Bateram na porta humilde<br>Porque era melhor que morrer<br>De dentro surgiu uma voz<br>Eis um novo NPC!</i></p>
				<p><i>Não encontro aleatório<br>Isto é um beco sem saída<br>Vocês veem um velhinho<br>Com zero pontos de vida</i></p>
				<p><i>Em volta, tudo quebrado<br>No chão seus produtos jazem<br>E agora eu pergunto:<br>"Então? O que vocês fazem?"</i></p>
				</blockquote>
				<p class="secret">Adaptado para o grupo da mesa: Tariq, Rak, Felix, Balthazar e Elyas (o trog é o Rak). O original dizia "entre eles, uma fada" (Ayla, sílfide). Se o personagem novo do Arthur entrar nesta sessão, leia "seis aventureiros".</p>`, 200),
			pagina("Garbin e a Oficina", `
				<p>Prateleiras quebradas, objetos jogados no chão, marcas de machado nas paredes, vidro quebrado, mesa estilhaçada, ferramentas destruídas. E, no centro, ${L(atores.garbin)}.</p>
				<p>Ele fabrica presentes de Gatal por encomenda. Os presentes são para os amigos dos clientes, como manda a tradição; os clientes moram longe, então os amigos passam na oficina para buscar. <i>Parece complicado demais? Não pense nisso, não podemos perder tempo, é quase dia de Gatal!</i></p>
				<p>Estava tudo pronto, ele descansava com um vinho quente, quando os gnolls atacaram: quebraram os presentes, bagunçaram tudo, espancaram o pobre ancião e fugiram. A neve já apagou as pegadas. Garbin não pode fabricar nada, está ferido demais (nem poções nem magias resolvem). <b>Só os aventureiros podem salvar o Gatal!</b></p>
				<h3>Você ainda acredita em Fada Madrinha?</h3>
				<p>A descrição básica lembra o Papai Noel, para dar um ícone reconhecível (muitos jogadores não sabem que no Gatal quem dá presentes é a Fada Madrinha). No fim, ela aparece como um <b>gato preto</b>, porque todo mundo associa Gatal a gatos. A Fada Madrinha pode ter qualquer aparência.</p>
				<h3>O que é Gatal?</h3>
				<p>Um feriado que pode ou não existir entre as fadas da Pondsmânia (talvez seja invenção da alquimista Aylarianna Purpúrea). É celebrado no dia 25 do Gato Pintado, um mês feérico, mas o feriado é móvel. O tema é a <b>amizade</b>, mais que a família: os amigos se reúnem em volta de uma mesa e comemoram amizade eterna. A Fada Madrinha surge com um saco cor-de-rosa e dá presentes; não importa ser bom ou mau: havendo amizade, há presentes.</p>`, 300),
			pagina("Handout · A Lista de Garbin", `
				<p>Garbin não conhece os amigos pessoalmente, mas tem a lista dos nomes e das personalidades:</p>
				<ul>${listaAmigos}</ul>
				<p>Eles chegam <b>à meia-noite em ponto</b>.</p>`, 400),
			pagina("Fabricação dos Presentes", `
				<p>Garbin tem todas as oficinas, bancadas e laboratórios, mas só em versões normais. Os <b>objetos</b> são só os que sobraram (${L(tabelaObjetos)}); os amigos conhecem a fama de Garbin e rejeitam materiais de fora. As ferramentas dos próprios personagens podem ser usadas.</p>
				<ul>
					<li><b>Mínimo de três objetos</b> por presente (menos parece lixo passado adiante). Mais objetos melhoram o presente.</li>
					<li><b>Tempo:</b> 1 hora, mais 1 hora por objeto além do terceiro. São 5 horas (das 19h à meia-noite) para 6 presentes.</li>
					<li><b>CD 25</b>, +2 por objeto além do terceiro.</li>
					<li><b>Ajuda:</b> cada hora a mais que um personagem gasta no mesmo presente permite outro teste de ajuda, cumulativo. Quem faz o teste pode ajudar a si mesmo assim. (Ajuda: CD 10, +1 e mais +1 a cada 10 acima.)</li>
					<li><b>Falha:</b> a primeira não estraga nada; a segunda no mesmo presente estraga um objeto aleatório; falhar por 5 ou mais estraga todos os objetos.</li>
					<li><b>Perícias</b> à escolha dos jogadores, desde que façam sentido (Ofício [culinária] para cozinhar um prato). Seja generoso. Magias e habilidades podem melhorar a manufatura, mas não inserir elementos (nada de presente feito de ilusão).</li>
					<li>Os jogadores sabem quando passam; peça que anotem o valor.</li>
				</ul>
				<p class="secret">A macro conta as horas de cada personagem; o relógio é o de quem mais trabalhou. Ajudantes gastam o tempo do presente mais as horas extras (inferido).</p>`, 500),
			pagina("Perigo Complexo · A Oficina de Gatal", `
				<p class="secret"><b>Adaptação nossa.</b> O livro não traz um perigo complexo nesta aventura: aqui a fase 2 vira um, no formato do Livro Básico (objetivo, efeito e ações). As regras de fabricação, ajuda, falha e entrega continuam as do livro; o que é novo são as horas como rodadas, os contratempos e as ações de apoio.</p>
				<h2>A Oficina de Gatal · ND 3</h2>
				<p><i>Cinco horas, seis presentes, uma oficina destruída e uma nevasca lá fora.</i> Ficha: ${L(atores.perigo)}.</p>
				<p><b>Objetivo:</b> ter os seis presentes prontos antes da meia-noite.</p>
				<p><b>Efeito:</b> o perigo dura <b>5 rodadas</b>, e cada rodada é <b>uma hora</b> (19h às 24h). Em cada hora, cada personagem faz <b>uma ação</b>. Fabricar ocupa 1 hora, mais 1 por objeto além do terceiro: quem fabrica com objetos extras fica ocupado nas horas seguintes. No início de cada hora, role 1d6 em ${L(tabelaContratempos)}:</p>
				<ol>${CONTRATEMPOS.map(([, n, t]) => `<li><b>${n}.</b> ${t}</li>`).join("")}</ol>
				<p><b>Objetos à vista:</b> no começo da noite, só uma parte da oficina está à vista (padrão da macro: 1 objeto do gabarito de cada amigo e mais 6 sorteados; ajuste no diálogo da primeira hora). O resto está soterrado: só pode virar presente depois que alguém <i>Vasculhar os escombros</i>.</p>
				<p>À meia-noite em ponto, os amigos batem à porta. Amigo sem presente pronto fica sem presente (não é agradado). Os presentes prontos vão para a entrega (Então É Gatal).</p>
				<h3>Ações</h3>
				<ul>
					<li><b>Fabricar (CD 25, +2 por objeto extra).</b> Como no livro (página Fabricação dos Presentes). Mínimo 3 objetos.</li>
					<li><b>Ajudar (CD 10).</b> Como no livro: +1 e mais +1 a cada 10 acima. Cada hora extra no mesmo presente dá outro teste de ajuda, inclusive a si mesmo.</li>
					${Object.values(ACOES_PERIGO).map(([n, per, cd, t]) => `<li><b>${n} (${per.map((k) => PERICIAS[k] ?? k).join(" ou ")} CD ${cd}).</b> ${t}</li>`).join("")}
				</ul>
				<p>Como sempre, os jogadores podem propor outras ações; julgue usando o objetivo e as ações acima como base. Seja generoso: o clima é de especial de fim de ano.</p>
				<h3>Na mesa</h3>
				<p>${linkMacro("perigo complexo")} começa cada hora (rola o contratempo e o Fortitude da nevasca para os selecionados) e resolve as ações novas. ${linkMacro("Oficina de Gatal")} continua fabricando, ajudando e entregando, e já aplica o frio, a ferramenta quebrada, o espírito gatalino e o conselho de Garbin no teste de fabricar. Estudar a lista e Embrulhar marcam o presente, e a entrega soma os +5 sozinha.</p>`, 550),
			pagina("Então É Gatal", `
				<p>Os seis amigos chegam ao mesmo tempo, à meia-noite. São deuses do Panteão; interprete como mortais extremamente excêntricos, sem raça definida, com roupas, maneirismos e postura muito parecidos com a representação normal do deus, mas não idênticos.</p>
				<table><tr><th>Amigo</th><th>Na verdade</th><th>Retribui com</th></tr>
				${Object.entries(AMIGOS).map(([k, a]) => `<tr><td>${L(atores[k])}</td><td>${a.deus}</td><td>${L(itemPorRole(`presente_${a.presente}`))}</td></tr>`).join("")}</table>
				<h3>A entrega</h3>
				<p>Um teste de perícia social por presente (seis ações separadas: um só personagem pode fazer todos, e os outros ajudam). Magias e habilidades valem. Não é situação tática, sem rodadas. Bônus:</p>
				<ul>
					<li>+5 por objeto além do terceiro.</li>
					<li>+5 se o presente combinar com o amigo (a critério do Mestre).</li>
					<li>+5 se o grupo mostrar muito espírito gatalino (acolhedores, dizendo "Feliz Gatal!").</li>
					<li>+5 se prepararam os presentes de um jeito especial (meias, laços de fita, uma cerimônia ou festinha).</li>
				</ul>
				<p><b>Fabricação + entrega precisam somar 80.</b> Parece alto, mas o grupo quase certamente consegue se entrar no espírito: um teste com +30 não é incomum. Cada amigo agradado dá seu presente.</p>`, 600),
			pagina("Gabarito dos Amigos (só o Mestre)", `
				<p class="secret"><b>Adaptação nossa:</b> o livro deixa "combina com o amigo" a critério do Mestre. Este gabarito é uma sugestão a partir da lista dos 100 objetos. Quem passar em <i>Estudar a lista de Garbin</i> recebe dicas tiradas daqui. Um presente com <b>2 ou mais</b> objetos de que o amigo gosta combina (+5 na entrega, a macro soma sozinha). Ideias criativas fora da lista também podem combinar: marque a caixa na entrega.</p>
				<p class="secret"><b>Perícia do teste de fabricar:</b> o livro deixa a escolha com os jogadores, desde que faça sentido com o presente (Ofício [culinária] para cozinhar um prato). A coluna Perícias traz sugestões; seja generoso. Ofício é o caminho natural (a macro usa o melhor Ofício do personagem), e quem não tem Ofício pode usar outra perícia que justifique.</p>
				<table><tr><th>Amigo</th><th>Perícias que fazem sentido</th><th>Gosta</th><th>Não gosta</th></tr>
				${Object.values(AMIGOS).map((a) => `<tr><td><b>${a.nome}</b></td><td>${a.pericias}</td><td>${a.gosta.map((n) => `${n}. ${OBJETOS[n - 1]}`).join("; ")}</td><td>${a.naoGosta.map((n) => `${n}. ${OBJETOS[n - 1]}`).join("; ")}</td></tr>`).join("")}</table>`, 650),
			pagina("Os Presentes dos Amigos", Object.values(PRESENTES).map((d) => `<h3>${d.name}</h3>${d.system.description.value}`).join(""), 700),
			pagina("Contingência e Epílogo", `
				<h3>Contingência: Sem Espírito Gatalino</h3>
				<p>Se os jogadores insistirem em perseguir os gnolls ou curar Garbin como numa aventura tradicional:</p>
				<ol>
					<li><b>A mais simples</b> (talvez frustrante): dizer que a proposta não é combate nem tática, mas uma brincadeira com os famosos "especiais de Natal".</li>
					<li><b>A mais divertida:</b> uma trilha sempre no rastro dos gnolls, sem nunca alcançá-los. No caminho, os seis amigos, um por um, contam que queriam um presente. Perto de cada um, uma parte da lista de objetos para fabricar o presente dele. Simplifique a fabricação. Use ${linkMacro("Perseguição")} (ela divide os 100 objetos em seis partes, por ordem: inferido).</li>
				</ol>
				<h3>Epílogo</h3>
				<p>Os amigos vão embora; Garbin também não está mais ali. Um barulho lá em cima: pela janela, um <b>gato preto</b> voa pelo céu, carregando um saco cor-de-rosa cheio de presentes.</p>
				<blockquote><p><i>Vá, Tariq! Vá, Balthazar!<br>Vocês sabem: "é horrível!"<br>Vá, Rak! Vá, Felix, Elyas!<br>Um dia subirão de nível!</i></p>
				<p><i>A campanha continua<br>Só depois do nascimento<br>Mas antes do nível 20<br>Não acaba Fim dos Tempos</i></p>
				<p><i>Talvez haja um TPK<br>Ou um jogo presencial<br>Por enquanto, boa noite<br>E a todos feliz Gatal!</i></p></blockquote>
				<p class="secret">A primeira estrofe já usa o grupo da mesa (o original chamava Ignis, Arius, Ayla, Rexthor e Kiki). Se o personagem novo do Arthur estiver junto, diga o nome dele antes de "Vocês sabem".</p>`, 800),
			pagina("Handout · O Que Sobrou na Oficina", `<p>Só estes objetos podem virar presentes:</p><ol>${OBJETOS.map((o) => `<li>${o}</li>`).join("")}</ol>`, 900)
		]
	});

	ui.notifications.info(`Especial de Gatal criado: Garbin, os seis amigos, os presentes, 2 tabelas, diário e 4 macros. Veja a pasta "${NOME_PASTA}".`);
})();
