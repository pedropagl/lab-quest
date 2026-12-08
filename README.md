<div align="center">

# Lab Quest

**O laboratório de impressão 3D como um jogo. O trabalho de verdade vira XP, carta de OVR, feitiço e chefe.**

![Phaser](https://img.shields.io/badge/Phaser-3.80.1-8b6bff?style=flat-square)
![JavaScript](https://img.shields.io/badge/JavaScript-ES2020-f7df1e?style=flat-square&logo=javascript&logoColor=black)
![Build](https://img.shields.io/badge/build-Python%203-3776ab?style=flat-square&logo=python&logoColor=white)
![Status](https://img.shields.io/badge/status-protótipo-ffb020?style=flat-square)

[Visão geral](#visão-geral) ·
[Como rodar](#como-rodar) ·
[Funcionalidades](#funcionalidades) ·
[Estrutura](#estrutura-do-projeto) ·
[Build](#build) ·
[Créditos](#créditos-e-licenças)

</div>

---

## Visão geral

Lab Quest é um jogo 2D de visão superior, feito em Phaser 3, em que a pessoa anda por um laboratório de impressão 3D (almoxarifado, fatiamento, impressoras, bancada de montagem, modelagem, marketing, portal de entrega) e executa as mesmas etapas do trabalho real.

A ideia central é **gamificação do trabalho**, não um jogo separado dele:

- O que a pessoa faz de verdade gera nota e evolução (impressão, fatiamento, montagem, logística, manutenção, modelagem, marketing).
- Não existem classes fixas. Quem faz várias funções evolui várias skills ao mesmo tempo.
- O ranking é uma **carta de OVR dinâmica**, estilo jogo de futebol: as 3 melhores skills pesam mais, e polivalência rende bônus.
- Recompensas são **previsíveis**. Não há sorteio, caixa-surpresa nem punição por faltar.

> O jogo é um protótipo e roda com dados simulados.

## Como rodar

Não há instalação. Abra um dos arquivos no navegador (precisa de internet para carregar o Phaser pela CDN):

| Arquivo | Quando usar |
|---|---|
| `Lab Quest (arquivo unico).html` | Compartilhar: um único arquivo com tudo embutido (exceto Phaser) |
| `Lab Quest.html` | Desenvolvimento: carrega `lab-config.js`, `lab-assets.js` e `lab-sprites.js` ao lado |

Controles: **WASD/setas** ou clique para andar, **E** para interagir, **1 a 5** para feitiços. Menus: **I** carrinho, **M** missões, **K** skills, **V** visual, **R** ranking, **L** extrato, **C** conquistas.

O progresso fica salvo no `localStorage` do navegador (chave `labquest_v1`).

## Funcionalidades

### Trabalho como jogo
- Cadeia completa: pegar material, fatiar, imprimir, montar, entregar no portal.
- Missões com guia visual (seta e anel apontam o próximo passo) e painel de missão ativa.
- Metas do dia (entregar 2 SKUs, limpar 1 falha, agradecer 1 colega) e sequência de presença.

### Ranking e temporadas (OVR dinâmico)
- 7 skills: Impressão, Fatiamento, Montagem, Logística, Manutenção, Modelagem e Marketing.
- Nota por skill de 35 a 99 (nível mais bônus de qualidade) e OVR pelas 3 melhores (50/30/20) com bônus de polivalência.
- Seta de forma (últimos 7 dias contra os 7 anteriores), título automático ("Mecânico-Montador") e carta Bronze, Prata, Ouro ou Especial.
- Temporadas mensais com prêmios pelo ganho de OVR (+2, +5, +9, +14) e histórico.

### Feitiços, mobs e chefe
- **Mobs:** Spaghetti nasce quando uma impressora falha; Retrabalho nasce quando um modelo ou material é reprovado.
- **Feitiços** (liberados por nível de skill): Limpeza Arcana, Refinar Malha, Holofote, Barreira de Adesão, Carrinho Veloz. Consomem **Foco**, que recarrega sozinho e com café.
- **Chefe da semana (raid):** 4 chefes rotativos, 1000 de vida, 3 fases. Todo trabalho real da equipe causa dano.

### Feedback imediato
- Números flutuantes, chuva de moedas e leve tremor de tela em ganhos grandes.
- Sons sintetizados com Web Audio (sem arquivos), com botão **Som: on/off** no topo.
- Faixas de cerimônia ao subir de nível, de carta de OVR e de faixa da temporada.
- **Combo:** ações seguidas dentro de 3 minutos (entregas e aprovações) sobem o multiplicador, com barra que decai.
- **Quase lá:** dicas como "Faltam 12 XP para Impressão nível 3" no painel de missão.
- **Baú do dia:** completou as 3 metas, abre um baú com prêmio cosmético **garantido**, em ciclo fixo de 7 dias (incomum, incomum, raro, incomum, raro, incomum, épico).
- **Marcos de sequência:** 3 dias (incomum), 7 dias (épico) e 14 dias (lendário).

### Personalização do boneco (Guarda-roupa)
Editor com pré-visualização animada: pele, cabelo, barba, roupas e cores livres, chapéus, óculos, máscaras, pescoço, crachás, itens nas costas, companheiro (pet), aura, rastro ao andar, cor do nome e títulos desbloqueáveis por conquista.

Cosméticos têm **raridade** (Comum, Incomum, Raro, Épico, Lendário), mostrada em cada item. Podem ser comprados com LC (moeda do jogo) ou ganhos em baús e marcos.

| Raridade | Exemplos |
|---|---|
| Comum | Boné do Lab, Capacete de obra, Headset, Mochila |
| Incomum | Chapéu de palha, Touca de chef, Monóculo, Capa, Rabo felino |
| Raro | Cartola, Chapéu de mago, Visor ciber, Jetpack, Corrente de ouro |
| Épico | Coroa, Auréola, Asas, Medalha, Crachá platina |
| Lendário | Chama viva, Asas de dragão, Aura arco-íris |

## Estrutura do projeto

```
lab quest/
├── Lab Quest.html                 # gerado (não editar à mão)
├── Lab Quest (arquivo unico).html # gerado, tudo embutido
├── Lab Quest.original.html        # base original, intocada
├── lab-config.js                  # configuração
├── lab-sprites.js                 # motor de sprites (paper-doll) e catálogo de cosméticos
├── lab-assets.js                  # imagens embutidas em base64
└── tools/
    ├── patch_html.py              # monta os HTMLs a partir da base + partes
    ├── parts/                     # cena, interface, ranking, feitiços, raid, juice...
    ├── build_assets.py            # empacota os assets
    └── tpng.py                    # utilitário de PNG
```

## Build

Os dois HTMLs finais são **gerados**: a base original recebe as partes de `tools/parts/` por substituições de texto.

```powershell
python -I tools/patch_html.py tools/parts
```

Edite sempre `tools/parts/*` (ou os arquivos `lab-*.js`) e rode o comando acima. Não edite `Lab Quest.html` diretamente: a próxima geração sobrescreve.

Partes principais:

| Arquivo | Conteúdo |
|---|---|
| `scene_new.js` | Mapa, estações, personagens, mobs, guia visual |
| `game_ui.js` | Metas do dia, sequência, painel de missão |
| `ranking.js` | OVR, cartas, temporadas, modelagem e marketing |
| `feiticos.js` | Feitiços, Foco e buffs |
| `raid.js` | Chefe semanal |
| `juice.js` | Sons, números flutuantes, combo, baú, marcos |
| `cust_new.js` / `cust.css` | Guarda-roupa e estilos |

## Segurança e privacidade

- Nada sai do navegador.
- O jogo não guarda dados pessoais além do nome de exibição.
- Sem punição por ausência: a sequência só reinicia, nada é retirado.

## Créditos e licenças

| Recurso | Licença |
|---|---|
| [Phaser 3.80.1](https://phaser.io) | MIT |
| untitled-farming-sim (Seasons Gone) | MIT |
| ScifiGameAssetSet | CC BY 4.0 (atribuição obrigatória) |
| pyxel | MIT |

Os sprites derivados desses pacotes mantêm a licença original. Ao redistribuir, preserve as atribuições acima.
