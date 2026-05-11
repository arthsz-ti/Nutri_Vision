# NutriPath Vision 🌿📸

Análise nutricional de alimentos com inteligência artificial. Tire uma foto de sua refeição e receba uma análise completa de calorias, macronutrientes e dicas nutricionais.

## � Configuração da API (OBRIGATÓRIA)

Para usar análise real de imagens, você precisa de uma chave da API do Google Gemini:

### 1. Obter chave API gratuita
- Acesse: https://makersuite.google.com/app/apikey
- Crie uma conta Google (se não tiver)
- Gere uma chave API gratuita

### 2. Configurar no projeto
Edite o arquivo `.env` na raiz do projeto:

```env
GEMINI_API_KEY=sua-chave-real-aqui
DEMO_MODE=False
```

### 3. Sem chave API?
O app funciona no **modo demo** com dados fictícios, mas você pode alterar para análise real a qualquer momento.

---

## �📁 Estrutura do Projeto

```
Nutri_Vision/
├── src/                    # Código React
│   ├── App.jsx            # Componente principal
│   └── main.jsx           # Entry point do React
├── backend/               # Backend Flask
│   └── app.py             # Servidor Python
├── public/                # Arquivos estáticos
│   └── index.html         # Template HTML
├── dist/                  # Build do React (gerado)
├── package.json           # Dependências do Node
├── requirements.txt       # Dependências do Python
└── vite.config.js         # Configuração do Vite
```

## 🚀 Como Rodar

### Instalação (primeira vez)

```bash
# Instalar dependências do Node
npm install

# Instalar dependências do Python
pip install -r requirements.txt
```

### Desenvolvimento (Frontend + Backend separados)

**Terminal 1 - Backend Flask:**
```bash
npm run backend
# ou: cd backend && python app.py
```

**Terminal 2 - Frontend React (com hot reload):**
```bash
npm run dev
```

Depois, abra [http://localhost:5173](http://localhost:5173) no navegador.

### Produção (tudo junto)

```bash
npm start
```

O app será compilado e servido em [http://localhost:5000](http://localhost:5000)

## ⚙️ Configuração

### Modo Demo vs Real

**Modo Demo (padrão sem API):**
- Usa dados fictícios de refeições brasileiras
- Sem custo de API
- Funciona offline
- Ideal para testes

**Modo Real (com API Gemini):**
- Análise real de imagens com IA
- Usa Google Gemini Vision
- Requer chave API gratuita
- Análise nutricional precisa

Para alternar modos, edite `.env`:
```env
DEMO_MODE=False  # Análise real
DEMO_MODE=True   # Dados fictícios
```

## 🔧 Tecnologias

- **Frontend:** React 18 + Vite
- **Backend:** Flask + Flask-CORS
- **IA:** Gemini API (ou modo demo com dados fictícios)
- **Build:** Vite

## 📝 Scripts Disponíveis

| Comando | Descrição |
|---------|-----------|
| `npm run dev` | Inicia Vite (desenvolvimento) |
| `npm run build` | Compila React para produção |
| `npm run backend` | Inicia servidor Flask |
| `npm run test-api` | Testa se a chave Gemini API está funcionando |
| `npm start` | Build + Flask (produção) |

## 🐛 Troubleshooting

**Erro: "Cannot find module 'flask'"**
```bash
pip install -r requirements.txt
```

**Erro: CORS blocked**
- O Flask já tem CORS configurado. Reinicie os servidores.

**Porta 5000 ou 5173 já em uso?**
- Mude a porta no `vite.config.js` ou no `backend/app.py`

---

**NutriPath Vision** • Alimentado por NutriPath AI
