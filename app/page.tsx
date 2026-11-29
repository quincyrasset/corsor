'use client'

import { useEffect, useRef, useState } from 'react'

const N = 1000

/* ---------- демо-данные ---------- */

function genPrice(n: number): number[] {
  const arr: number[] = []
  let v = 18500
  for (let i = 0; i < n; i++) {
    v += (Math.random() - 0.47) * 35
    v = Math.max(18000, Math.min(19200, v))
    arr.push(v)
  }
  return arr
}

function genCrash(n: number): number[] {
  const arr: number[] = []
  let v = 0
  for (let i = 0; i < n; i++) {
    v += (Math.random() - 0.5) * 1.2
    v *= 0.97
    if (Math.random() < 0.015) v = -(3 + Math.random() * 8)
    arr.push(Math.max(-12, Math.min(13, v)))
  }
  return arr
}

function calcSma(arr: number[], p: number): (number | null)[] {
  return arr.map((_, i) => {
    if (i < p - 1) return null
    let s = 0
    for (let k = i - p + 1; k <= i; k++) s += arr[k]
    return s / p
  })
}

/* ---------- отрисовка верхнего графика ---------- */

function drawMain(cv: HTMLCanvasElement, price: number[],
  s1: (number | null)[], s2: (number | null)[]) {
  const dpr = window.devicePixelRatio || 1
  const w = cv.clientWidth, h = cv.clientHeight
  cv.width = w * dpr; cv.height = h * dpr
  const ctx = cv.getContext('2d')!
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h)

  const R = 70, T = 8, B = 26
  const min = Math.min(...price) - 50
  const max = Math.max(...price) + 50
  const X = (i: number) => (i * (w - R)) / (price.length - 1)
  const Y = (v: number) => T + ((max - v) / (max - min)) * (h - T - B)

  ctx.font = '11px sans-serif'
  for (let k = 0; k <= 5; k++) {
    const yy = T + ((h - T - B) * k) / 5
    ctx.strokeStyle = '#ececec'
    ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(w - R, yy); ctx.stroke()
    ctx.fillStyle = '#555'; ctx.textAlign = 'left'
    ctx.fillText((max - ((max - min) * k) / 5).toFixed(0), w - R + 6, yy + 4)
  }
  for (let k = 1; k < 6; k++) {
    const xx = ((w - R) * k) / 6
    ctx.strokeStyle = '#f0f0f0'
    ctx.beginPath(); ctx.moveTo(xx, T); ctx.lineTo(xx, h - B); ctx.stroke()
    ctx.fillStyle = '#555'; ctx.textAlign = 'center'
    ctx.fillText(String(Math.round((N * k) / 6)), xx, h - 8)
  }

  // красный пунктир (уровень таргета)
  const ty = Y(max - (max - min) * 0.12)
  ctx.strokeStyle = '#e53935'; ctx.setLineDash([6, 4])
  ctx.beginPath(); ctx.moveTo(0, ty); ctx.lineTo(w - R, ty); ctx.stroke()
  ctx.setLineDash([])

  const line = (data: (number | null)[], color: string, lw = 1.4) => {
    ctx.strokeStyle = color; ctx.lineWidth = lw
    ctx.beginPath()
    let started = false
    data.forEach((v, i) => {
      if (v == null || Number.isNaN(v)) { started = false; return }
      if (!started) { ctx.moveTo(X(i), Y(v)); started = true }
      else ctx.lineTo(X(i), Y(v))
    })
    ctx.stroke()
  }
  line(s1, '#43a047')
  line(s2, '#fb8c00')
  line(price.map((v) => v), '#2962ff', 1.2)

  // инфо-бокс, как на референсе
  const bx = w * 0.2, by = h * 0.3, bw = 220, bh = 40
  ctx.fillStyle = 'rgba(255,255,255,0.95)'
  ctx.strokeStyle = '#cfd8dc'
  ctx.fillRect(bx, by, bw, bh); ctx.strokeRect(bx, by, bw, bh)
  ctx.fillStyle = '#333'; ctx.textAlign = 'left'
  ctx.fillText('ID: 9 833 496   2026-11-27 08:13', bx + 8, by + 16)
  ctx.fillText('P&L: +107.00', bx + 8, by + 32)
}

/* ---------- отрисовка нижнего графика ---------- */

function drawCrash(cv: HTMLCanvasElement, crash: number[]) {
  const dpr = window.devicePixelRatio || 1
  const w = cv.clientWidth, h = cv.clientHeight
  cv.width = w * dpr; cv.height = h * dpr
  const ctx = cv.getContext('2d')!
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h)

  const R = 70, T = 22, B = 8
  const max = 14, min = -14
  const X = (i: number) => (i * (w - R)) / (crash.length - 1)
  const Y = (v: number) => T + ((max - v) / (max - min)) * (h - T - B)

  ctx.font = '11px sans-serif'
  for (const val of [13.8, 12, 6.01, 0, -6.01, -12, -13.8]) {
    const yy = Y(val)
    ctx.strokeStyle = '#f0f0f0'
    ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(w - R, yy); ctx.stroke()
    ctx.fillStyle = '#555'; ctx.textAlign = 'left'
    ctx.fillText(val.toFixed(2), w - R + 6, yy + 4)
  }

  ctx.strokeStyle = '#e53935'; ctx.setLineDash([6, 4])
  ctx.beginPath(); ctx.moveTo(0, Y(0)); ctx.lineTo(w - R, Y(0)); ctx.stroke()
  ctx.setLineDash([])

  ctx.strokeStyle = '#f2a83b'; ctx.lineWidth = 1.3
  ctx.beginPath()
  crash.forEach((v, i) => (i ? ctx.lineTo(X(i), Y(v)) : ctx.moveTo(X(i), Y(v))))
  ctx.stroke()

  // подписи глубоких провалов
  ctx.fillStyle = '#e65100'; ctx.textAlign = 'center'
  crash.forEach((v, i) => {
    if (i > 0 && i < crash.length - 1 && v < -4 &&
      v <= crash[i - 1] && v < crash[i + 1]) {
      ctx.fillText(v.toFixed(1), X(i), Y(v) + 13)
    }
  })

  ctx.fillStyle = '#e65100'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'left'
  ctx.fillText('ZL 9.90% (RTP)', 10, 16)

  const badges: [string, string][] = [['1h', '#1976d2'], ['6h', '#1976d2'], ['22h', '#7b1fa2'], ['24h', '#d32f2f']]
  badges.forEach(([t, c], i) => {
    const bw = 32, bx = w - R - (badges.length - i) * (bw + 6) - 8
    ctx.fillStyle = c
    ctx.beginPath(); ctx.roundRect(bx, 6, bw, 18, 4); ctx.fill()
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = '11px sans-serif'
    ctx.fillText(t, bx + bw / 2, 19)
  })
}

/* ---------- вспомогательные элементы панели ---------- */

function Panel({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <div style={{ background: '#f4f6f8', borderRadius: 6, padding: 10, marginBottom: 10 }}>
      {title && <div style={{ fontSize: 11, color: '#1565c0', fontWeight: 700, marginBottom: 6 }}>{title}</div>}
      {children}
    </div>
  )
}

function Row({ k, v, color }: { k: string; v: string; color?: string }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, padding: '2px 0' }}>
      <span style={{ color: '#555' }}>{k}</span>
      <span style={{ fontWeight: 600, color: color || '#222' }}>{v}</span>
    </div>
  )
}

const targets = ['1.00x', '2.00x', '10.00x', '50x', '100x', '1000x']

export default function Home() {
  const mainRef = useRef<HTMLCanvasElement>(null)
  const crashRef = useRef<HTMLCanvasElement>(null)
  const [sma1, setSma1] = useState(100)
  const [sma2, setSma2] = useState(200)
  const [target, setTarget] = useState('10.00x')

  useEffect(() => {
    const price = genPrice(N)
    const crash = genCrash(N)
    const draw = () => {
      if (mainRef.current)
        drawMain(mainRef.current, price, calcSma(price, sma1), calcSma(price, sma2))
      if (crashRef.current) drawCrash(crashRef.current, crash)
    }
    draw()
    window.addEventListener('resize', draw)
    return () => window.removeEventListener('resize', draw)
  }, [sma1, sma2])

  const input: React.CSSProperties = { flex: 1, padding: '4px 6px', fontSize: 12, border: '1px solid #cfd8dc', borderRadius: 4 }
  const ok: React.CSSProperties = { padding: '4px 10px', marginLeft: 6, background: '#1976d2', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer' }

  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'Arial, sans-serif', background: '#fff', color: '#222' }}>
      {/* графики */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, borderRight: '1px solid #e0e0e0' }}>
        <canvas ref={mainRef} style={{ width: '100%', height: '62%', display: 'block' }} />
        <canvas ref={crashRef} style={{ width: '100%', height: '38%', display: 'block', borderTop: '1px solid #e0e0e0' }} />
      </div>

      {/* правая панель */}
      <div style={{ width: 300, overflowY: 'auto', padding: 8, background: '#fafbfc' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 4, fontSize: 11, marginBottom: 8 }}>
          {['CUR 301', 'MAX 23.6%', 'Fac 2388408', 'FLN 5'].map((s) => (
            <div key={s} style={{ background: '#eef2f7', padding: 4, borderRadius: 4, textAlign: 'center' }}>{s}</div>
          ))}
        </div>

        <button style={{ width: '100%', padding: 8, background: '#1976d2', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', marginBottom: 10 }}>
          Открыть бота
        </button>

        <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>Target: 10</div>

        <Panel title="TARGET">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 4 }}>
            {targets.map((t) => (
              <button key={t} onClick={() => setTarget(t)}
                style={{
                  padding: 6, fontSize: 12, borderRadius: 4, cursor: 'pointer',
                  background: target === t ? '#1976d2' : '#fff',
                  color: target === t ? '#fff' : '#222',
                  border: '1px solid #cfd8dc',
                }}>{t}</button>
            ))}
          </div>
          <div style={{ display: 'flex', marginTop: 8 }}>
            <input style={input} placeholder="Свой таргет..." />
            <button style={ok}>OK</button>
          </div>
          <button style={{ width: '100%', marginTop: 8, padding: 6, background: '#eceff1', border: '1px solid #cfd8dc', borderRadius: 4, cursor: 'pointer', fontSize: 12 }}>
            Подрезать Таргет
          </button>
        </Panel>

        <Panel title="ПОКАЗАТЬ ИГРЫ">
          <div style={{ display: 'flex', marginBottom: 6 }}>
            <input style={input} defaultValue="10000" />
            <button style={ok}>OK</button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5,1fr)', gap: 4 }}>
            {['1000', '4000', '7000', '10000', 'ВСЁ'].map((t) => (
              <button key={t} style={{ padding: 5, fontSize: 11, background: '#fff', border: '1px solid #cfd8dc', borderRadius: 4, cursor: 'pointer' }}>{t}</button>
            ))}
          </div>
        </Panel>

        <Panel title="SMA ПЕРИОДЫ">
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 6 }}>
            <span style={{ width: 46, fontSize: 12, color: '#43a047', fontWeight: 700 }}>SMA 1</span>
            <input style={input} type="number" value={sma1}
              onChange={(e) => setSma1(Number(e.target.value) || 1)} />
            <button style={ok}>OK</button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: 6 }}>
            <span style={{ width: 46, fontSize: 12, color: '#fb8c00', fontWeight: 700 }}>SMA 2</span>
            <input style={input} type="number" value={sma2}
              onChange={(e) => setSma2(Number(e.target.value) || 1)} />
            <button style={ok}>OK</button>
          </div>
          <div style={{ fontSize: 10, color: '#888' }}>
            Смена суммы SMA 2 — линия выключается
          </div>
        </Panel>

        <Panel title="ОНЛАЙН">
          <Row k="Статус" v="● подключен" color="#43a047" />
          <Row k="Last ID" v="9 842 193" />
          <Row k="Start Log" v="2026-11-26 22:22:25" />
          <Row k="End Log" v="2026-11-30 00:00:06" />
          <Row k="Games" v="10 000" />
        </Panel>

        <Panel>
          <Row k="Count" v="1 040" />
          <Row k="Payout" v="10,400" />
          <Row k="Return" v="+4.00" color="#43a047" />
          <Row k="AvgHit" v="9.62" />
        </Panel>

        <Panel title="ExpWinrate (RTP 99%)">
          <div style={{ background: '#e3f2fd', padding: 6, borderRadius: 4, textAlign: 'center', fontWeight: 700 }}>9.90%</div>
        </Panel>

        <Panel>
          <Row k="Winrate" v="10.40% (10.0k Games)" color="#43a047" />
          <Row k="ROI" v="4.0%" color="#43a047" />
          <Row k="MaxDist" v="60" color="#e53935" />
          <Row k="LastDist" v="4" />
          <Row k="MaxCombo" v="4" />
          <Row k="LastCombo" v="237" />
        </Panel>

        <Panel title="Статистика 24ч">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 4, fontSize: 11, marginBottom: 6 }}>
            {['1x', '6x', '12x', '24x'].map((t) => (
              <button key={t} style={{ padding: 4, background: '#1976d2', color: '#fff', border: 'none', borderRadius: 4 }}>{t}</button>
            ))}
          </div>
          <Row k="Payout" v="3 663" />
          <Row k="1.00x (краш)" v="75 (2,90%)" />
          <Row k="< 2.00x" v="1666 (5,06%)" />
          <Row k="≥ 2.00x" v="1557 (45,94%)" />
          <Row k="> 10.00x" v="347 (10,63%)" color="#43a047" />
          <Row k="> 100.00x" v="71 (2,19%)" color="#43a047" />
          <Row k="> 1000.00x" v="4 (0,15%)" color="#e53935" />
        </Panel>

        <Panel title="СТАТИСТИКА ПО ДНЯМ">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 8 }}>
            {[
              ['1.00x%', '#b39ddb'], ['<2.00x%', '#4fc3f7'], ['≥2.00x%', '#f48fb1'],
              ['>5.00x%', '#a5d6a7'], ['>10x%', '#ffcc80'], ['>100.00x%', '#90caf9'],
              ['>1000x%', '#ce93d8'],
            ].map(([t, c]) => (
              <span key={t} style={{ fontSize: 10, padding: '2px 6px', borderRadius: 4, background: c, color: '#333' }}>{t}</span>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <span style={{ fontSize: 12, marginRight: 4 }}>≥</span>
            <input style={{ ...input, flex: 1 }} defaultValue="10" />
            <button style={{ ...ok, marginLeft: 6 }}>Показать</button>
          </div>
        </Panel>
      </div>
    </div>
  )
}
