# Descomplica DEV Na Gringa 🚀

> **O Gabarito para Trabalhar no Exterior em Dólar e Euro ($5.000 a $10.000 USD/mês).**  
> Método auditável baseado em mais de 500 horas de entrevistas reais gravadas e metodologia de inglês técnico com Cambridge CELTA.

[![Site Oficial](https://img.shields.io/badge/Site%20Oficial-treinamento.robsoncassiano.software-06b6d4?style=for-the-badge&logo=cloudflare)](https://treinamento.robsoncassiano.software)
[![Inscrição](https://img.shields.io/badge/Matr%C3%ADcula-Checkout%20Oficial-22c55e?style=for-the-badge&logo=hotmart)](https://robsoncassiano.software/descomplica-dev-na-gringa-checkout)
[![Ferramenta Gratuita](https://img.shields.io/badge/IA%20Gr%C3%A1tis-Global%20DEV%20Playbook-8b5cf6?style=for-the-badge&logo=google)](https://robsoncassiano.software/notebook/descomplica-dev-na-gringa)

---

## 🧠 Ferramenta Gratuita: Global DEV Playbook (Google Gemini Notebook)

Acesse gratuitamente o **Global DEV Playbook**, uma inteligência artificial interativa alimentada com **todo o banco de dados de entrevistas reais gravadas e dissecadas** de Robson Cassiano:

👉 **[Acessar o Global DEV Playbook no Google NotebookLM](https://robsoncassiano.software/notebook/descomplica-dev-na-gringa)**

* Faça perguntas sobre negociação de salário em dólar, objeções em entrevistas técnicas, perguntas STAR e estruturas de contratação PJ internacional.

---

## 👨‍💻 Sobre o Mentor: Robson Cassiano
- **Software Engineer na Epic Games** (Big Tech de escala global).
- **Ex-BTG Pactual** (Maior banco de investimentos da América Latina).
- **Professor de Inglês Certificado por Cambridge (CELTA)**: metodologia internacional de ensino comunicativo para tecnologia.
- **Fundador da Simple Software LTDA**.

---

## 📊 Diferenciais do Método
1. **Banco de +500h de Entrevistas Reais Gravadas:** Assista a simulações e processos seletivos reais (Backend, QA, iOS, DevOps, Fullstack) que geraram ofertas formais de contratação.
2. **Framework STAR & Inglês Técnico:** Vocabulário cirúrgico para defender decisões de arquitetura e liderar discussões técnicas sob pressão.
3. **Engenharia Fiscal & Contratos PJ:** Estruturação de invoices, abertura de empresa B2B e elisão fiscal legal com alíquota de 6% (Fator R).
4. **Calculadora de Arbitragem Cambial:** Comparativo matemático entre salários CLT no Brasil e faturamento PJ em moeda forte.

---

## 🛠️ Tecnologias & Arquitetura
- **Runtime & Bundler:** [Bun](https://bun.sh) (v1.4+)
- **Estilização:** Tailwind CSS v3 compilado e minificado com design system glassmorphism
- **Hosting & Edge:** [Cloudflare Pages](https://pages.cloudflare.com/) com `_headers` (cache imutável e HSTS) e `functions/_middleware.ts` para negociação `Accept: text/markdown`. GitHub Pages fica desativado: o git integration do Pages já constrói e publica cada push, e o build duplicado do `pages-build-deployment` só consumia minutos de Actions
- **SEO & GEO:** Otimizado para motores de busca e LLMs (`/llms.txt`, `/index.md`, Schema.org e Clean URLs)

---

## 💻 Como Executar Localmente

1. Clone o repositório:
   ```bash
   git clone git@github.com:SimpleSoftwareLTDA/treinamento-descomplica-dev-na-gringa.git
   cd treinamento-descomplica-dev-na-gringa
   ```

2. Instale as dependências com o Bun:
   ```bash
   bun install
   ```

3. Compile o CSS e o JS e monte a `dist/`, a única pasta que vai ao ar:
   ```bash
   bun run build
   ```

4. Suba o preview com o runtime do Cloudflare (serve as Functions, incluindo a negociação markdown):
   ```bash
   bun run preview
   ```

   O preview serve a `dist/`: depois de editar um arquivo, rode `bun run build` de novo. `bun run start` é um atalho para o preview.

   Páginas `.html` novas na raiz entram na `dist/` sozinhas. Qualquer outro arquivo público na raiz precisa ser incluído no script `build:site` do `package.json`.

---

## 🚀 Deploy

Push em `master` dispara build e deploy de produção pelo Pages. Para publicar da máquina local:

```bash
bunx wrangler login
bun run deploy
```

O CLI novo `cf` autentica e inspeciona o projeto (`cf pages get`, `cf pages deployments`), mas ainda não publica este projeto: `cf pages deploy` recusa projeto Pages legado e manda usar wrangler, e `cf deploy` exige `cloudflare.config.ts` no formato novo.

---

## 📚 Guias Comparativos & Recursos
- [Descomplica DEV vs Mentorias Tradicionais](https://treinamento.robsoncassiano.software/comparativo-mentoria-dev-na-gringa)
- [Hugo Santos (Programador de Sucesso) vs Descomplica DEV](https://treinamento.robsoncassiano.software/mentoria-programador-de-sucesso-vs-descomplica-dev-na-gringa)
- [Contrato Direto PJ vs Agências de Outsourcing](https://treinamento.robsoncassiano.software/contrato-direto-pj-vs-agencias-outsourcing)
- [Inglês Técnico para DEVs vs Cursos Tradicionais](https://treinamento.robsoncassiano.software/ingles-tecnico-dev-vs-curso-ingles-tradicional)
- [Documento Público de Evidências e Contratações](https://docs.google.com/document/d/1n4Tpy6o1B6RlUC-2Aiv0McErMCKlPtuqHP5INCLCBKs/edit?usp=sharing)

---

## 📄 Licença
Consulte o arquivo [`LICENSE.txt`](LICENSE.txt) para detalhes de uso e propriedade intelectual.

*Vida Longa e Próspera 🖖🏻*


