<div align="center">

<img src="ZenEstoque/assets/logo.png" alt="Logo do ZenEstoque" width="96" />

# ZenEstoque

**Seu estoque organizado, em qualquer lugar.**

Aplicativo de controle de estoque, caixa e validade para mercados, mercearias, hortifrútis e padarias.
É a versão para celular do sistema web ZenEstoque (PHP).

![Expo](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=black)
![Plataformas](https://img.shields.io/badge/Android%20%7C%20iOS%20%7C%20Web-6C3FC5)
![Banco](https://img.shields.io/badge/banco%20local-v4-6C3FC5)
![Idioma](https://img.shields.io/badge/idioma-PT--BR-009C3B)

<img src="docs/telas/inicio.png" width="200" alt="Tela Início" />
<img src="docs/telas/vender.png" width="200" alt="Tela Vender" />
<img src="docs/telas/validades.png" width="200" alt="Tela Validades" />
<img src="docs/telas/relatorios.png" width="200" alt="Tela Relatórios" />

</div>

---

## Sumário

1. [O que é o ZenEstoque](#-o-que-é-o-zenestoque)
2. [Principais funcionalidades](#-principais-funcionalidades)
3. [Como rodar o aplicativo](#-como-rodar-o-aplicativo)
4. [Primeiro acesso](#-primeiro-acesso)
5. [Como usar, passo a passo](#-como-usar-passo-a-passo)
6. [Regras de negócio](#-regras-de-negócio)
7. [Banco de dados](#️-banco-de-dados)
8. [Estrutura do projeto](#-estrutura-do-projeto)
9. [Equivalência com o sistema PHP](#-equivalência-com-o-sistema-php)
10. [Problemas comuns](#️-problemas-comuns)
11. [Próximos passos](#-próximos-passos)

---

## 📦 O que é o ZenEstoque

O ZenEstoque ajuda o pequeno comércio a saber **o que tem**, **onde está**, **quando vence** e **quanto vendeu**.
Tudo roda no próprio celular: os dados ficam guardados no aparelho e o app funciona mesmo sem internet.

Ele nasceu como sistema web em PHP + MySQL (pasta `test-main`). Este app em React Native mantém as mesmas
tabelas, mensagens e regras do sistema web e acrescenta caixa (PDV), relatórios, validade de perecíveis e
promoção automática.

## ✨ Principais funcionalidades

| Área | O que faz |
|---|---|
| 🏠 **Início** | Valor do estoque, itens guardados, vendas e faturamento do dia, atalhos e alertas de estoque baixo e de vencimento. |
| 🏷️ **Produtos** | Cadastro com preço, custo, lucro e margem calculados na hora, código de barras, estoque mínimo, fornecedor e **validade padrão**. |
| 📦 **Estoque** | Quantidade por local, ocupação de cada armazenamento, entrada, saída, transferência entre locais e ajuste (perda, avaria, inventário). |
| 🛒 **Vender (caixa)** | Busca por nome ou código, carrinho, desconto, 5 formas de pagamento, troco e recibo. |
| 🧾 **Vendas** | Lista de pedidos com resumo financeiro, recibo e cancelamento com devolução ao estoque. |
| ⏳ **Validades** | Central de avisos com cores: 🟢 mais de 7 dias, 🟡 de 3 a 7 dias, 🔴 até 2 dias, e os vencidos à parte. |
| 💸 **Promoção automática** | Lotes perto de vencer entram sozinhos em promoção no caixa (padrão 15% e 30%), sem nunca vender abaixo do custo. |
| 📊 **Relatórios** | Faturamento por dia, lucro, ticket médio, mais vendidos, formas de pagamento, categorias e dinheiro parado por local. |
| 📤 **Exportação** | Vendas, resumo gerencial e validades em **Excel (CSV)** e **PDF**, prontos para o contador. |
| 🛍️ **Reposição** | Lista de compras dos produtos abaixo do mínimo, agrupada por fornecedor, com custo estimado. |
| 🔁 **Movimentações** | Histórico de cada entrada e saída, com saldo antes e depois e quem fez. |
| 👥 **Usuários** | O administrador libera cadastros novos, bloqueia acessos e define outros administradores. |
| 🗂️ **Cadastros auxiliares** | Categorias, marcas, tipos, períodos, locais de armazenamento, fornecedores e formas de pagamento. |
| 🎨 **Conforto** | Tema escuro, fonte grande e layout que se adapta a celular, tablet e tela larga. |

O app já vem com **62 produtos de exemplo**, entre eles **44 perecíveis de mercado e feira** (banana, alface,
pão francês, leite, frango, peixe, ovos...) com a validade padrão de cada um já cadastrada.

## 🚀 Como rodar o aplicativo

### O que você precisa

- **Node.js** na versão LTS (20 ou mais nova) e o **npm**, que vem junto: <https://nodejs.org>
- Um celular Android ou iPhone com o app **Expo Go** atualizado (compatível com o **SDK 58**).
- Computador e celular **na mesma rede Wi-Fi**.

### Passo a passo

```bash
# 1. Entre na pasta do app
cd ZenEstoque

# 2. Instale as dependências (só na primeira vez)
npm install

# 3. Inicie o servidor do Expo
npx expo start
```

4. Vai aparecer um **QR Code** no terminal.
   - **Android:** abra o Expo Go e toque em *Scan QR code*.
   - **iPhone:** abra a câmera, aponte para o QR Code e toque no aviso do Expo Go.
5. O app abre na tela de login. Na primeira abertura ele cria o banco com os dados de exemplo.

### Outras formas de rodar

| Comando | Quando usar |
|---|---|
| `npx expo start --tunnel` | O celular não está na mesma rede, ou a rede bloqueia a conexão (Wi-Fi de faculdade, por exemplo). |
| `npx expo start --web` | Abrir no navegador do computador. |
| `npx expo start -c` | Limpar o cache quando algo estranho acontecer. |
| `npx expo start --android` | Abrir direto em um emulador Android já aberto. |

### Gerar um APK para instalar no Android

O projeto já tem o `eas.json` com o perfil `preview`, que gera um APK:

```bash
cd ZenEstoque
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile preview
```

No fim, o EAS mostra um link para baixar o APK e instalar no celular.

## 🔑 Primeiro acesso

| Campo | Valor |
|---|---|
| Email | `teste@teste.com` |
| Senha | `12345678` |
| Perfil | Administrador |

**Criar conta:** na aba *Criar conta* qualquer pessoa se cadastra, mas entra como **pendente**.
Ela só consegue entrar depois que um administrador libera o acesso em *Mais › Usuários e acessos*.

| Perfil | Pode |
|---|---|
| **Operador** | Vender, dar desconto de até 10%, dar entrada e saída no estoque e consultar tudo. |
| **Administrador** | Tudo do operador, mais desconto de até 50%, vender abaixo do custo, cancelar vendas, liberar e bloquear usuários e configurar a promoção automática. |

## 📱 Como usar, passo a passo

### 1. Cadastrar um produto

*Mais › Produtos › +* (ou *Início › Cadastro*). Preencha nome, preço de venda e custo; o app mostra o lucro e a
margem enquanto você digita. Em **Validade padrão (dias)** escolha um atalho (1, 3, 7, 15, 30, 90 ou 180) ou deixe
*Não vence* para produtos que não estragam.

### 2. Dar entrada no estoque

*Início › Entrada*. Escolha o produto, o local e a quantidade. Para perecíveis, a **data de validade já vem
preenchida** com hoje mais a validade padrão do produto (banana: 7 dias). Se você mudar a data, o app cria um
**lote novo**, para não misturar mercadorias com vencimentos diferentes.

### 3. Vender

Toque no botão roxo **Vender**, no centro da barra de baixo.

1. Toque nos produtos para colocá-los no carrinho (ou busque pelo nome ou pelo código de barras).
2. Abra o carrinho, ajuste as quantidades e, se quiser, aplique um desconto.
3. Escolha a forma de pagamento. Em dinheiro, informe o valor recebido e o app calcula o troco.
4. Toque em **Confirmar venda**. O recibo aparece na hora e o estoque é baixado.

Produtos perto de vencer aparecem com a etiqueta **−15%** ou **−30%** e o preço antigo riscado.

### 4. Acompanhar as validades

Toque no **sino** do topo (o número mostra quantos avisos existem) ou em *Mais › Validades*.
Os quadrados coloridos funcionam como filtro. Em cada lote dá para **Vender agora** ou, se já venceu,
**Dar baixa (perda)**.

### 5. Ver relatórios e exportar

*Mais › Relatórios*. Escolha 7 ou 30 dias. No cartão **Exportar relatório** escolha o tipo
(Vendas para o contador, Resumo gerencial ou Validades) e toque em **Excel** ou **PDF**.

### 6. Repor mercadoria

*Mais › Reposição* mostra o que está abaixo do mínimo, separado por fornecedor, com a quantidade sugerida
e quanto a compra vai custar.

### 7. Personalizar

Toque na sua inicial no canto superior direito para abrir o menu: perfil, ajuda, **tema escuro**,
**fonte grande** e sair da conta.

<div align="center">
<img src="docs/telas/produtos.png" width="180" alt="Produtos" />
<img src="docs/telas/estoque.png" width="180" alt="Estoque" />
<img src="docs/telas/carrinho.png" width="180" alt="Carrinho" />
<img src="docs/telas/recibo.png" width="180" alt="Recibo" />
<img src="docs/telas/tema-escuro.png" width="180" alt="Tema escuro" />
</div>

## 📏 Regras de negócio

**Estoque**
- Não dá para tirar mais do que existe.
- O estoque baixo é calculado pelo **total do produto** em todos os locais, comparado ao estoque mínimo.
- Toda entrada, saída, transferência e ajuste grava uma linha no histórico de movimentações.
- Não dá para excluir categoria, marca, tipo ou fornecedor que tenha produtos, nem produto ou local com estoque.

**Caixa**
- A forma de pagamento é obrigatória. Em dinheiro, o valor recebido precisa cobrir o total.
- A baixa sai primeiro do lote que **vence antes** (FEFO).
- Desconto de até 10% para operador e de até 50% para administrador.
- Vender abaixo do custo e cancelar uma venda são ações só do administrador. Ao cancelar, o estoque volta.

**Validade e promoção**
- 🟢 Verde: mais de 7 dias · 🟡 Amarelo: de 3 a 7 dias · 🔴 Vermelho: até 2 dias · ⛔ Vencido.
- Lote vencido **não pode ser vendido**; o caminho é dar baixa como perda.
- Promoção automática padrão: **15%** na faixa amarela e **30%** na vermelha. O administrador muda os
  percentuais (de 0% a 80%) ou desliga a promoção na tela Validades.
- O preço promocional **nunca fica abaixo do custo**.

## 🗄️ Banco de dados

O app não se conecta ao MySQL. Ele guarda um banco local no aparelho (AsyncStorage) com as mesmas tabelas do
`zenestoque.sql` e algumas novas.

| Versão | O que trouxe |
|---|---|
| **v1** | Tabelas do PHP: `status`, `categoria`, `tipo`, `marca`, `periodo`, `armazenamento`, `produto`, `estoque`, `venda`, `users` |
| **v2** | `fornecedor`, `forma_pagamento`, `movimentacao`; código de barras, estoque mínimo, lote e validade |
| **v3** | `pedido` (caixa), cancelamento de vendas, status Bloqueado |
| **v4** | `configuracao` (promoção), validade padrão por produto, % de promoção na venda, catálogo de perecíveis |

Quem atualiza o app **não perde dados**: na abertura, o app percebe a versão antiga e roda as migrações
sozinho (`MIGRACOES` em `src/database/db.js`). Os detalhes, inclusive o SQL equivalente para o MySQL do
sistema PHP, estão em [BANCO_DE_DADOS.md](BANCO_DE_DADOS.md).

## 🧱 Estrutura do projeto

```text
ZenEstoque-React-Native-main/
├── README.md                 # Este arquivo
├── BANCO_DE_DADOS.md         # Tabelas, migrações e SQL equivalente
├── docs/telas/               # Prints usados neste README
└── ZenEstoque/
    ├── App.js                # Rotas (React Navigation) + provedores de tema e sessão
    ├── app.json / eas.json   # Configuração do Expo e dos builds
    ├── assets/               # Logo e ícones
    └── src/
        ├── components/       # AppLayout (cabeçalho, sino, barra de abas), ui.js, Recibo, HelpCard
        ├── config/           # Campos das entidades auxiliares
        ├── context/          # AuthContext (usuário logado)
        ├── dao/              # Regras de negócio, um DAO por tabela (Pedido, Estoque, Validade...)
        ├── database/         # db.js (banco e migrações), seed.js (dados iniciais), catalogo.js (perecíveis)
        ├── navigation/       # Abas e redirecionamentos
        ├── screens/          # As 18 telas do app
        ├── services/         # Sessão (login/logout)
        ├── storage/          # Chaves do AsyncStorage
        ├── theme/            # Cores, tema escuro e fonte grande
        └── utils/            # Formatação, busca, validade e exportação
```

**Tecnologias:** Expo SDK 58, React Native 0.88, React 19, React Navigation 7, AsyncStorage e Ionicons.

## 🔄 Equivalência com o sistema PHP

| Tela do app | Arquivo no PHP |
|---|---|
| LoginScreen | login.php |
| HomeScreen | index.php |
| EstoqueScreen / CadastroEstoqueScreen | estoque.php / cadastroEstoque.php |
| ProdutosScreen / ProdutoFormScreen | produtos.php / cadastroProduto.php / editarProduto.php |
| VendasScreen | vendas.php |
| GerenciarScreen (Mais) | editar.php |
| CadastrosScreen / CadastroFormScreen | categorias, marcas, tipos, períodos e armazenamentos |
| AjudaScreen / PerfilScreen | ajuda.php / perfil.php |
| Vender, Relatórios, Reposição, Validades, Movimentações, Usuários | Novas no app |

## 🛠️ Problemas comuns

| Problema | Solução |
|---|---|
| O celular não abre pelo QR Code | Confira se estão na mesma rede ou use `npx expo start --tunnel`. |
| "Project is incompatible with this version of Expo Go" | Atualize o Expo Go na loja; o projeto usa o SDK 58. |
| Tela branca ou erro estranho depois de atualizar | Rode `npx expo start -c` para limpar o cache. |
| "Seu cadastro ainda não foi liberado" | Entre como administrador e libere em *Mais › Usuários e acessos*. |
| Quero voltar aos dados de exemplo | Apague os dados do Expo Go (Android: Configurações › Apps › Expo Go › Limpar dados) ou, no navegador, limpe os dados do site. |
| No celular o PDF sai como texto | No celular o app compartilha o relatório pelo menu do sistema. Arquivos PDF e planilha de verdade precisam das bibliotecas da seção abaixo. |

## 🧭 Próximos passos

- Gerar PDF e planilha de verdade no celular com `expo-print`, `expo-sharing` e `expo-file-system`.
- Ler código de barras com a câmera (`expo-camera`).
- Notificação no celular quando um lote entrar na faixa vermelha (`expo-notifications`).
- Sincronizar com o banco MySQL do sistema PHP por uma API.
- Foto de perfil (`expo-image-picker`).

---

<div align="center">

Feito por **Eduardo**, **Rafaela** e **Vinicius**.

</div>
