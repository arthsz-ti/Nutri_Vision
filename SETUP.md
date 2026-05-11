# 🚀 Guia Rápido de Inicialização

## ✅ Tudo já está instalado!

As dependências foram instaladas com sucesso. Escolha uma das opções abaixo:

---

## 🎯 Opção 1: Desenvolvimento (RECOMENDADO)

Abre dois terminais e roda cada um em um:

### Terminal 1 - Backend Flask:
```powershell
cd c:\projetos\Nutri_Vision
npm run backend
```

### Terminal 2 - Frontend React:
```powershell
cd c:\projetos\Nutri_Vision
npm run dev
```

Depois acesse: **http://localhost:5173** 🎉

---

## 🤖 Opção 2: Um Click (Windows)

**Execute um desses arquivos na pasta do projeto:**

- **`start-dev.bat`** ← Clique duplo aqui! (mais fácil)
- Ou `start-dev.ps1` (PowerShell)

Isso abre automaticamente 2 terminais com:
- Backend em http://localhost:5000
- Frontend em http://localhost:5173

---

## 🌍 Opção 3: Produção (Tudo junto)

```powershell
npm start
```

Acesse: **http://localhost:5000**

---

## 📋 O que cada comando faz

| Comando | Função |
|---------|--------|
| `npm run dev` | Inicia Vite (Frontend com hot reload) |
| `npm run backend` | Inicia Flask (Backend) |
| `npm run build` | Compila React para produção |
| `npm run test-api` | Testa se a chave Gemini API está funcionando |
| `npm start` | Build + Flask (produção) |

---

## 🛠 Troubleshooting

**Erro "Porta 5000/5173 já em uso?"**
- Feche outras abas do navegador
- Ou mate o processo: `taskkill /IM python.exe` e `taskkill /IM node.exe`

**Erro "Flask not found"**
```powershell
pip install -r requirements.txt
```

**Erro "npm not found"**
- Instale Node.js: https://nodejs.org

---

## 📚 Estrutura Final

```
Nutri_Vision/
├── src/
│   ├── App.jsx          ← Componente React principal
│   └── main.jsx         ← Entry point
├── backend/
│   ├── app.py           ← Servidor Flask
│   └── requirements.txt
├── dist/                ← Build React (gerado)
├── index.html           ← Template HTML
├── package.json         ← Scripts npm
├── vite.config.js       ← Config Vite
├── start-dev.bat        ← Atalho para iniciar (Windows)
├── start-dev.ps1        ← Atalho (PowerShell)
└── README.md            ← Documentação completa
```

---

## 🎯 Como usar o app

1. **Tire/envie uma foto** de uma refeição
2. **Clique em "Analisar"**
3. **Receba:** 
   - ✅ Alimentos identificados
   - 📊 Calorias e macronutrientes
   - 💡 Dicas nutricionais

---

## 🔐 Modo Demo vs Real

**Modo Demo (padrão):**
- Usa dados fictícios
- Sem custo de API
- Funciona offline

**Modo Real (opcional):**
- Usa Google Gemini API
- Análise real de imagens
- Configure em `backend/app.py`:

```python
DEMO_MODE = False
```

E defina a chave API:
```powershell
$env:GEMINI_API_KEY = "sua-chave-aqui"
```

---

**Pronto? Clique em `start-dev.bat` e divirta-se! 🎉**
