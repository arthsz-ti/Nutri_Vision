#!/usr/bin/env python3
"""
Teste da API do Gemini para NutriPath Vision
Execute este script para verificar se sua chave API está funcionando.
"""

import os
import base64
import requests
from dotenv import load_dotenv

# Carregar variáveis de ambiente
load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent"

def test_api():
    if not GEMINI_API_KEY:
        print("❌ GEMINI_API_KEY não configurada no arquivo .env")
        print("Obtenha uma chave gratuita em: https://makersuite.google.com/app/apikey")
        return False

    # Criar uma imagem de teste simples (1x1 pixel transparente)
    test_image = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg=="

    prompt = """Você é um nutricionista. Analise esta imagem e responda SOMENTE com JSON válido:
{"foods":[{"name":"teste","weight_g":100,"kcal":50,"protein_g":5,"carb_g":10,"fat_g":2,"confidence":95}],"tips":"Teste realizado com sucesso.","meal_label":"Teste API"}"""

    payload = {
        "contents": [{
            "parts": [
                {"text": prompt},
                {"inline_data": {"mime_type": "image/png", "data": test_image}}
            ]
        }],
        "generationConfig": {"temperature": 0.2, "maxOutputTokens": 1024}
    }

    try:
        print("🔍 Testando conexão com Gemini API...")
        resp = requests.post(
            GEMINI_URL,
            params={"key": GEMINI_API_KEY},
            json=payload,
            timeout=30
        )

        if resp.ok:
            print("✅ API funcionando! Resposta recebida.")
            data = resp.json()
            print("📄 Resposta da IA:", data["candidates"][0]["content"]["parts"][0]["text"][:200] + "...")
            return True
        else:
            print(f"❌ Erro na API: {resp.status_code}")
            print("📄 Detalhes:", resp.text[:300])
            return False

    except Exception as e:
        print(f"❌ Erro de conexão: {e}")
        return False

if __name__ == "__main__":
    print("🧪 Teste da API NutriPath Vision")
    print("=" * 40)

    success = test_api()

    if success:
        print("\n🎉 Sua configuração está correta!")
        print("O app agora fará análise real das imagens.")
    else:
        print("\n⚠️  Verifique sua configuração e tente novamente.")
        print("Dica: Certifique-se de que a chave API é válida e tem quota disponível.")