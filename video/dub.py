"""Monta a dublagem: trata cada fala (voz grave e sombria), encaixa no beat e mixa com a trilha.
uso: py video/dub.py <pasta do ffmpeg/bin> [natural|grave]
Saída: video/out/dub.wav ou dub_grave.wav (voz + trilha com ducking)."""
import subprocess, sys, os, json

BIN = sys.argv[1]
STYLE = sys.argv[2] if len(sys.argv) > 2 else 'natural'
FF, FP = os.path.join(BIN, 'ffmpeg.exe'), os.path.join(BIN, 'ffprobe.exe')
ROOT = os.path.dirname(os.path.abspath(__file__))
VOZ = os.path.join(ROOT, 'build', 'voz' if STYLE == 'natural' else 'voz_' + STYLE)
OUT = os.path.join(ROOT, 'out')
DUB = 'dub.wav' if STYLE == 'natural' else f'dub_{STYLE}.wav'
B = 60 / 140
T_SIL = 102 * B
TC = T_SIL + 0.3
# id: (início em segundos, fim máximo em segundos)
S = lambda n: n * B
CUES = {
    '01': (S(1), S(7.6)), '02': (S(10.5), S(15.9)), '03': (S(16), S(19.9)), '04': (S(20), S(27.8)),
    '05': (S(28), S(31.9)), '06': (S(32), S(35.9)), '07': (S(36), S(41.9)), '08': (S(42), S(47.9)),
    '09': (S(48), S(53.9)), '10': (S(54), S(59.9)), '11': (S(60), S(67.8)), '12': (S(68), S(71.9)),
    '13': (S(72), S(76.4)), '14': (S(76.5), S(80)), '15': (S(98) + .05, T_SIL - .06),
    '16': (TC + .15, TC + 2.25), '17': (TC + 2.35, 49.5),
}
# voz neural natural com cara de estúdio: corpo no grave, presença, compressão e um quarto curto
FX = ('silenceremove=start_periods=1:start_threshold=-50dB:stop_periods=-1:stop_threshold=-50dB:stop_duration=0.35,'
      'aresample=48000,highpass=f=75,equalizer=f=120:t=q:w=1:g=3.5,equalizer=f=350:t=q:w=1.2:g=-2,'
      'equalizer=f=3500:t=q:w=1.3:g=2.5,equalizer=f=9000:t=h:w=1:g=1.5,'
      'acompressor=threshold=-22dB:ratio=3.5:attack=6:release=140:makeup=3.5,'
      'asoftclip=type=tanh:param=1.05,aecho=0.85:0.6:28|55:0.10|0.06,volume=1.15')
if STYLE == 'anuncio':
    # narrador de anúncio: brilho e presença na frente da trilha, compressão firme, sem sala
    FX = ('silenceremove=start_periods=1:start_threshold=-50dB:stop_periods=-1:stop_threshold=-50dB:stop_duration=0.3,'
          'aresample=48000,highpass=f=90,equalizer=f=160:t=q:w=1:g=2,equalizer=f=450:t=q:w=1.2:g=-2.5,'
          'equalizer=f=3000:t=q:w=1.2:g=3.5,equalizer=f=10000:t=h:w=1:g=2.5,'
          'acompressor=threshold=-24dB:ratio=5:attack=4:release=100:makeup=5,'
          'asoftclip=type=tanh:param=1.05,volume=1.2')
if STYLE == 'grave':
    # voz grossa e próxima do microfone: -1,5 semitom, efeito de proximidade, leve rouquidão, quase sem sala
    P = 2 ** (-1.5 / 12)
    FX = ('silenceremove=start_periods=1:start_threshold=-50dB:stop_periods=-1:stop_threshold=-50dB:stop_duration=0.35,'
          f'aresample=48000,asetrate={48000 * P:.0f},aresample=48000,atempo={1 / P:.5f},'
          'highpass=f=60,equalizer=f=105:t=q:w=0.9:g=6,equalizer=f=400:t=q:w=1.2:g=-3,'
          'equalizer=f=2800:t=q:w=1.4:g=1.5,equalizer=f=7000:t=q:w=1:g=-1.5,'
          'acompressor=threshold=-24dB:ratio=4:attack=8:release=160:makeup=4,'
          'asoftclip=type=tanh:param=1.25,aecho=0.9:0.5:18:0.06,volume=1.15')

def dur(p):
    r = subprocess.run([FP, '-v', 'error', '-show_entries', 'format=duration', '-of', 'json', p], capture_output=True, text=True)
    return float(json.loads(r.stdout)['format']['duration'])

parts, inputs, mix = [], [], []
for i, (k, (t0, t1)) in enumerate(CUES.items()):
    src, tmp = os.path.join(VOZ, k + '.wav'), os.path.join(VOZ, k + '_fx.wav')
    subprocess.run([FF, '-y', '-loglevel', 'error', '-i', src, '-af', FX, '-ac', '2', tmp], check=True)
    d, room = dur(tmp), t1 - t0
    speed = min(1.3, d / room) if d > room else 1.0
    if speed > 1:
        fit = tmp.replace('_fx', '_fit')
        subprocess.run([FF, '-y', '-loglevel', 'error', '-i', tmp, '-af', f'atempo={speed:.4f}', fit], check=True)
        tmp = fit
    print(f'{k}  {d:5.2f}s  janela {room:5.2f}s  vel {speed:.2f}')
    inputs += ['-i', tmp]
    mix.append(f'[{i + 1}:a]adelay={int(t0 * 1000)}|{int(t0 * 1000)},apad[v{i}]')

n = len(CUES)
vlist = ''.join(f'[v{i}]' for i in range(n))
graph = (';'.join(mix) + f';{vlist}amix=inputs={n}:normalize=0:duration=longest,atrim=0:50,asplit=2[voz][sc];'
         '[0:a]volume=0.82[mus];[mus][sc]sidechaincompress=threshold=0.03:ratio=5:attack=15:release=280:makeup=1[duck];'
         '[duck][voz]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-13:TP=-1.2:LRA=9,aresample=48000')
subprocess.run([FF, '-y', '-loglevel', 'error', '-i', os.path.join(OUT, 'master.wav'), *inputs,
                '-filter_complex', graph, '-t', '50', '-c:a', 'pcm_s16le', os.path.join(OUT, DUB)], check=True)
print(DUB, 'ok')
