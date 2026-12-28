# TourBrazil — Portal Oficial (Acomodações Exclusivas & Gestão Corporativa)

Repositório estático bilíngue (**PT / EN**) preparado para publicação gratuita no **GitHub Pages**, integrado ao motor de tarifas (`precos.js`), calendário (`calendario.js`), checkout oficial via **Asaas** e backend seguro via **Google Apps Script + Google Sheets**.

---

## 1. Estrutura de Arquivos do Repositório

```text
tourbrazil-site/
├── index.html                  # Página principal completa (PT/EN + Carrosséis + Modais + Antibot)
├── precos.js                   # Tarifas, links Asaas, planos B2B e códigos corporativos
├── calendario.js               # Bloqueios de datas por unidade e calendário de feiras
├── google-apps-script.gs       # Código de integração segura com Google Sheets e E-mail
├── README.md                   # Este guia de publicação e manutenção
└── assets/
    ├── brand/
    │   ├── logo-tourbrazil.png
    │   ├── hero-bg.jpg
    │   └── mapa-brasil-expansao.png
    ├── hp1/
    │   ├── foto-de-capa.jpg
    │   ├── quarto-e-estacao-integrados.jpg
    │   ├── estacao-de-trabalho.jpg
    │   ├── bancada-de-refeicoes-e-cafe.jpg
    │   ├── cozinha-equipada.jpg
    │   ├── banheiro-privativo.jpg
    │   └── garagem-interna.jpg
    └── hp2/
        ├── foto-capa.jpg
        ├── cama-casal-suite.jpg
        ├── estacao-trabalho-confortavel.jpg
        ├── banheiro-suite.jpg
        ├── lavabo.jpg
        ├── area-cafe.jpg
        ├── maquina-lava-e-seca.jpg
        └── garagem-interna.jpg
```

---

## 2. Como Publicar no GitHub Pages (Passo a Passo)

1. Acesse [GitHub](https://github.com/) e crie um novo repositório público chamado **`tourbrazil-site`**.
2. Clique em **Add file** → **Upload files** e arraste todos os arquivos e a pasta `assets` da sua pasta local `tourbrazil-site` para dentro do navegador.
3. Clique em **Commit changes**.
4. Vá em **Settings** (Configurações) → menu lateral **Pages**.
5. Em **Build and deployment > Branch**, selecione **`main`** e **`/ (root)`**, depois clique em **Save**.
6. Aguarde cerca de 1 a 2 minutos: o link público do seu site aparecerá no topo da página (`https://seuusuario.github.io/tourbrazil-site/`).

---

## 3. Como Ativar o Banco de Dados no Google Sheets (Blindado)

1. Acesse o Google Drive da conta **`tourbrazil.saopaulo@gmail.com`** e crie uma nova planilha (mantenha-a **privada**).
2. No menu superior da planilha, clique em **Extensões** → **Apps Script**.
3. Apague o conteúdo inicial, cole todo o código do arquivo **`google-apps-script.gs`** e clique no ícone de salvar.
4. Clique no botão azul **Implantar** → **Nova implantação**.
5. Selecione o tipo **App da Web**, configure:
   - **Executar como:** `Eu (tourbrazil.saopaulo@gmail.com)`
   - **Quem pode acessar:** `Qualquer pessoa`
6. Clique em **Implantar**, autorize as permissões e copie a **URL do App da Web** gerada.
7. Abra o arquivo **`precos.js`** no GitHub, cole essa URL dentro de `googleSheetsWebhookUrl: "COLE_AQUI"` e salve.

---

## 4. Manutenção Rápida do Dia a Dia

* **Bloquear datas reservadas:** Abra `calendario.js` e adicione `{ inicio: "AAAA-MM-DD", fim: "AAAA-MM-DD", motivo: "Reservado" }` na unidade correspondente (`hp1` ou `hp2`).
* **Alterar preços ou links do Asaas:** Abra `precos.js` e edite apenas os números ou URLs.
* **Cadastrar novo Código Corporativo para cliente:** Abra `precos.js`, vá até `codigosCorporativosAtivos` e adicione `"CODIGOCLIENTE": 0.10` (ou `0.15` / `0.20`).
