import os, base64, json, requests
from flask import Flask, render_template, request, jsonify

app = Flask(__name__)
app.config["UPLOAD_FOLDER"] = "static/uploads"
os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)

GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY", "AIzaSyDyaMz1AsytTfUsT4hXJcoe-jPNvlW5Kxs")
GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent"

PROMPT = """Você é um nutricionista especializado em análise visual de alimentos brasileiros.
Analise esta imagem e identifique TODOS os alimentos visíveis (arroz, feijão, carne, salada, etc.).

Responda SOMENTE com JSON válido, sem markdown, sem texto extra:
{"foods":[{"name":"nome em português","weight_g":100,"kcal":0,"protein_g":0,"carb_g":0,"fat_g":0,"confidence":90}],"tips":"Dica nutricional em 2-3 frases sobre esta refeição."}"""


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/analyze", methods=["POST"])
def analyze():
    if "image" not in request.files:
        return jsonify({"error": "Nenhuma imagem enviada"}), 400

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
        "count": len(foods),
        "foods": foods,
        "tips": result.get("tips", ""),
        "totals": {
            "kcal":      round(sum(f.get("kcal", 0)      for f in foods), 1),
            "weight_g":  round(sum(f.get("weight_g", 0)  for f in foods), 1),
            "protein_g": round(sum(f.get("protein_g", 0) for f in foods), 1),
            "carb_g":    round(sum(f.get("carb_g", 0)    for f in foods), 1),
            "fat_g":     round(sum(f.get("fat_g", 0)     for f in foods), 1),
        }
    })


if __name__ == "__main__":
    app.run(debug=True)
