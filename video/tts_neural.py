"""Gera as falas com voz neural (edge-tts) em video/build/voz/NN.wav.
uso: video/build/.venv/Scripts/python.exe video/tts_neural.py <pasta do ffmpeg/bin> [arquivo de falas] [pasta de saída em build/]"""
import asyncio, os, subprocess, sys
import edge_tts

FF = os.path.join(sys.argv[1], 'ffmpeg.exe')
ROOT = os.path.dirname(os.path.abspath(__file__))
FALAS = sys.argv[2] if len(sys.argv) > 2 else 'falas_neural.txt'
VOZ = os.path.join(ROOT, 'build', sys.argv[3] if len(sys.argv) > 3 else 'voz')
VOICE = 'pt-BR-AntonioNeural'
os.makedirs(VOZ, exist_ok=True)

async def main():
    with open(os.path.join(ROOT, FALAS), encoding='utf-8') as f:
        rows = [l.strip().split('|', 3) for l in f if l.strip() and not l.startswith('#')]
    for k, rate, pitch, text in rows:
        mp3 = os.path.join(VOZ, k + '.mp3')
        await edge_tts.Communicate(text, VOICE, rate=rate, pitch=pitch).save(mp3)
        subprocess.run([FF, '-y', '-loglevel', 'error', '-i', mp3, '-ar', '48000', os.path.join(VOZ, k + '.wav')], check=True)
        print(k, 'ok')

asyncio.run(main())
