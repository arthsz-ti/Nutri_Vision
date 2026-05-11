import os, base64, json, random, time
import requests
from flask import Flask, render_template, request, jsonify, send_from_directory
from flask_cors import CORS
from dotenv import load_dotenv

# Carregar variáveis de ambiente
load_dotenv()

app = Flask(__name__)
CORS(app)

# Configurar pastas
app.config["UPLOAD_FOLDER"] = "static/uploads"
os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)

# ──────────────────────────────────────────────
# Configurações da API
# ──────────────────────────────────────────────
DEMO_MODE = os.getenv("DEMO_MODE", "False").lower() == "true"
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent"

PROMPT = """Você é um nutricionista especializado em análise visual de alimentos brasileiros.
Analise esta imagem de refeição e identifique TODOS os alimentos visíveis.

Responda SOMENTE com JSON válido, sem markdown, sem texto extra:
{"foods":[{"name":"nome em português","weight_g":150,"kcal":200,"protein_g":10,"carb_g":25,"fat_g":5,"confidence":90}],"tips":"Dica nutricional em 2-3 frases em português sobre esta refeição.","meal_label":"Nome curto da refeição em português"}"""

# ──────────────────────────────────────────────
# Pratos de demonstração (dados fictícios)
# ──────────────────────────────────────────────
DEMO_MEALS = [
    {
        "label": "Prato Brasileiro Típico",
        "foods": [
            {"name": "Arroz branco cozido",   "weight_g": 180, "kcal": 234, "protein_g": 4.3,  "carb_g": 51.5, "fat_g": 0.4,  "confidence": 97},
            {"name": "Feijão carioca",         "weight_g": 130, "kcal": 130, "protein_g": 8.5,  "carb_g": 23.8, "fat_g": 0.5,  "confidence": 95},
            {"name": "Bife grelhado",          "weight_g": 120, "kcal": 222, "protein_g": 26.4, "carb_g": 0.0,  "fat_g": 12.6, "confidence": 91},
            {"name": "Couve refogada",         "weight_g":  60, "kcal":  38, "protein_g": 2.4,  "carb_g":  4.1, "fat_g": 1.8,  "confidence": 88},
            {"name": "Farofa de manteiga",     "weight_g":  40, "kcal":  97, "protein_g": 1.0,  "carb_g": 15.6, "fat_g": 3.4,  "confidence": 83},
        ],
        "tips": "Prato equilibrado com boas fontes de proteína e carboidrato complexo. Considere reduzir a farofa para diminuir o sódio total da refeição. A couve é excelente fonte de ferro e vitamina C.",
        "meal_label": "Prato Brasileiro Típico",
    },
    {
        "label": "Salada Fitness",
        "foods": [
            {"name": "Alface americana",       "weight_g":  80, "kcal":  11, "protein_g": 0.8,  "carb_g":  1.6, "fat_g": 0.1,  "confidence": 96},
            {"name": "Frango grelhado",        "weight_g": 150, "kcal": 248, "protein_g": 37.0, "carb_g":  0.0, "fat_g": 9.8,  "confidence": 94},
            {"name": "Tomate cereja",          "weight_g":  70, "kcal":  14, "protein_g": 0.7,  "carb_g":  3.1, "fat_g": 0.1,  "confidence": 98},
            {"name": "Cenoura ralada",         "weight_g":  50, "kcal":  20, "protein_g": 0.5,  "carb_g":  4.7, "fat_g": 0.1,  "confidence": 90},
            {"name": "Azeite de oliva",        "weight_g":  10, "kcal":  88, "protein_g": 0.0,  "carb_g":  0.0, "fat_g": 10.0, "confidence": 79},
        ],
        "tips": "Refeição rica em proteína magra e baixo índice glicêmico, ideal para quem busca emagrecimento saudável. O azeite fornece gorduras boas que auxiliam na absorção de vitaminas lipossolúveis presentes nas verduras.",
        "meal_label": "Salada Fitness",
    },
    {
        "label": "Macarrão com Molho",
        "foods": [
            {"name": "Macarrão espaguete",     "weight_g": 200, "kcal": 260, "protein_g": 9.4,  "carb_g": 51.2, "fat_g": 1.2,  "confidence": 95},
            {"name": "Molho de tomate",        "weight_g": 100, "kcal":  44, "protein_g": 1.8,  "carb_g":  9.1, "fat_g": 0.3,  "confidence": 88},
            {"name": "Carne moída refogada",   "weight_g": 100, "kcal": 218, "protein_g": 21.5, "carb_g":  0.5, "fat_g": 13.8, "confidence": 87},
            {"name": "Queijo parmesão",        "weight_g":  15, "kcal":  61, "protein_g": 5.5,  "carb_g":  0.6, "fat_g": 4.1,  "confidence": 82},
        ],
        "tips": "Macarrão é fonte de energia de liberação gradual. Para tornar o prato mais nutritivo, prefira versões integrais e controle a quantidade de queijo. A carne moída complementa bem a proteína do trigo.",
        "meal_label": "Macarrão com Molho",
    },
    {
        "label": "Café da Manhã Reforçado",
        "foods": [
            {"name": "Pão francês",            "weight_g":  50, "kcal": 134, "protein_g": 4.3,  "carb_g": 26.6, "fat_g": 0.6,  "confidence": 97},
            {"name": "Ovo mexido",             "weight_g":  80, "kcal": 129, "protein_g": 9.6,  "carb_g":  1.6, "fat_g": 9.2,  "confidence": 93},
            {"name": "Mamão papaia",           "weight_g": 120, "kcal":  46, "protein_g": 0.7,  "carb_g": 11.9, "fat_g": 0.1,  "confidence": 91},
            {"name": "Queijo minas frescal",   "weight_g":  40, "kcal":  48, "protein_g": 5.7,  "carb_g":  0.8, "fat_g": 2.4,  "confidence": 85},
            {"name": "Café com leite",         "weight_g": 200, "kcal":  52, "protein_g": 2.8,  "carb_g":  5.0, "fat_g": 1.8,  "confidence": 80},
        ],
        "tips": "Café da manhã balanceado com proteína, carboidrato e fruta natural. O ovo é uma das proteínas mais completas disponíveis. Evite adicionar açúcar ao café para reduzir o índice glicêmico da refeição.",
        "meal_label": "Café da Manhã Reforçado",
    },
]


def build_totals(foods):
    return {
        "kcal":      round(sum(f["kcal"]      for f in foods), 1),
        "weight_g":  round(sum(f["weight_g"]  for f in foods), 1),
        "protein_g": round(sum(f["protein_g"] for f in foods), 1),
        "carb_g":    round(sum(f["carb_g"]    for f in foods), 1),
        "fat_g":     round(sum(f["fat_g"]     for f in foods), 1),
    }


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/analyze", methods=["POST"])
def analyze():
    if "image" not in request.files:
        return jsonify({"error": "Nenhuma imagem enviada"}), 400

    # ── MODO DEMONSTRAÇÃO ──────────────────────
    if DEMO_MODE:
        time.sleep(2.2)  # simula latência da IA
        meal = random.choice(DEMO_MEALS)
        foods = meal["foods"]
        return jsonify({
            "demo": True,
            "meal_label": meal["meal_label"],
            "count": len(foods),
            "foods": foods,
            "tips": meal["tips"],
            "totals": build_totals(foods),
        })

    # ── MODO REAL (Gemini API) ─────────────────
    file = request.files["image"]
    image_data = file.read()
    b64 = base64.standard_b64encode(image_data).decode("utf-8")
    media_type = file.content_type or "image/jpeg"

    payload = {
        "contents": [{
            "parts": [
                {"text": PROMPT},
                {"inline_data": {"mime_type": media_type, "data": b64}}
            ]
        }],
        "generationConfig": {"temperature": 0.2, "maxOutputTokens": 1024}
    }

    resp = requests.post(
        GEMINI_URL,
        params={"key": GEMINI_API_KEY},
        json=payload,
        timeout=30
    )

    if not resp.ok:
        return jsonify({"error": f"Erro Gemini: {resp.status_code} - {resp.text[:200]}"}), 500

    raw = resp.json()
    text = raw["candidates"][0]["content"]["parts"][0]["text"]
    text = text.replace("```json", "").replace("```", "").strip()

    try:
        result = json.loads(text)
    except json.JSONDecodeError:
        return jsonify({"error": "Falha ao interpretar resposta da IA"}), 500

    foods = result.get("foods", [])
    return jsonify({
        "demo": False,
        "meal_label": result.get("meal_label", "Refeição Analisada"),
        "count": len(foods),
        "foods": foods,
        "tips": result.get("tips", ""),
        "totals": build_totals(foods),
    })


# Servir arquivos estáticos da pasta dist
@app.route('/')
def serve_index():
    return send_from_directory('../dist', 'index.html')


@app.route('/<path:filename>')
def serve_static(filename):
    try:
        return send_from_directory('../dist', filename)
    except:
        # Se não encontrar o arquivo, retorna o index.html (para React Router)
        return send_from_directory('../dist', 'index.html')


if __name__ == "__main__":
    app.run(debug=True, port=5000)
