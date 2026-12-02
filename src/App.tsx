import { useMemo, useState } from 'react';

type Piece = { name: string; quantity: string; cut: string; notes: string };
type Plan = { garment: string; summary: string; difficulty: string; confidence: number; pieces: Piece[]; materials: string[]; steps: string[]; assumptions: string[]; warnings: string[] };

const sample: Plan = {
  garment: 'Relaxed woven blouse',
  summary: 'A loose-fitting blouse with a gently dropped shoulder, front opening, and long sleeves. The image does not show the back or inside construction.',
  difficulty: 'Confident beginner', confidence: 68,
  pieces: [
    { name: 'Front bodice', quantity: '2 mirrored', cut: 'Main fabric', notes: 'Allow opening edge for buttons or facing.' },
    { name: 'Back bodice', quantity: '1 on fold', cut: 'Main fabric', notes: 'Back details inferred; check against your garment.' },
    { name: 'Sleeve', quantity: '2 mirrored', cut: 'Main fabric', notes: 'Shape and length are approximate from the photo.' },
    { name: 'Neck facing / collar', quantity: 'As needed', cut: 'Main or contrast fabric', notes: 'Choose a simple facing if collar construction is unclear.' }
  ],
  materials: ['Lightweight woven fabric', 'Thread to match', 'Buttons or chosen closure', 'Interfacing for opening (optional)'],
  steps: ['Trace and adjust pieces to your measurements; add seam allowances.', 'Stay-stitch the neckline and finish shoulder seams.', 'Set sleeves into the armholes, then sew side and sleeve seams.', 'Finish the neckline and front opening; add closure.', 'Hem sleeves and blouse, then press.'],
  assumptions: ['Back view and internal finishing are not visible.', 'Dimensions cannot be recovered accurately from a single photo.', 'Suggested ease and seam allowances must be checked with a test garment.'],
  warnings: ['This is a planning suggestion, not a cut-ready or fit-tested pattern. Make a toile before cutting fashion fabric.']
};

const units = ['cm', 'in'];

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [category, setCategory] = useState('Not sure');
  const [fabric, setFabric] = useState('Not sure');
  const [skill, setSkill] = useState('Confident beginner');
  const [unit, setUnit] = useState('cm');
  const [measurements, setMeasurements] = useState({ chest: '', waist: '', hips: '', length: '' });
  const [plan, setPlan] = useState<Plan | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [mock, setMock] = useState(false);
  const canGenerate = !!file && !busy;

  const measurementLabels = useMemo(() => [['chest', 'Chest / bust'], ['waist', 'Waist'], ['hips', 'Hips'], ['length', 'Garment length']] as const, []);

  function selectFile(next?: File) {
    if (!next) return;
    if (!next.type.startsWith('image/')) { setError('Choose an image file (JPEG, PNG, or WebP).'); return; }
    if (next.size > 12 * 1024 * 1024) { setError('Image must be 12 MB or smaller.'); return; }
    setError(''); setPlan(null); setFile(next);
    setPreview(URL.createObjectURL(next));
  }

  async function generate() {
    if (!file) return;
    setBusy(true); setError(''); setPlan(null);
    try {
      const image = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = reject; reader.readAsDataURL(file);
      });
      const response = await fetch('/api/analyze', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ image, category, fabric, skill, unit, measurements }) });
      if (!response.ok) throw new Error((await response.json().catch(() => ({}))).error || 'Analysis service unavailable.');
      const data = await response.json(); setPlan(data.plan); setMock(Boolean(data.mock));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
    } finally { setBusy(false); }
  }

  function insertPlan() {
    if (!plan) return;
    parent.postMessage({ pluginMessage: { type: 'INSERT_PLAN', plan } }, '*');
  }

  return <main className="app-shell">
    <header className="topbar"><div className="brand-mark">✳</div><div><h1>Pattern Plan</h1><p>From garment photo to sewing plan</p></div><span className="beta">BETA</span></header>
    <section className="intro"><span className="eyebrow">A thoughtful starting point</span><h2>Make a plan from what you see.</h2><p>Upload one garment photo. Get a pattern-piece suggestion and a practical construction outline.</p></section>
    <section className="form-section"><div className="section-heading"><span className="step">01</span><div><h3>Choose a reference photo</h3><p>Front or three-quarter view works best.</p></div></div>
      <label className={`upload ${preview ? 'has-image' : ''}`} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); selectFile(e.dataTransfer.files[0]); }}>
        <input type="file" accept="image/png,image/jpeg,image/webp" onChange={e => selectFile(e.target.files?.[0])} />
        {preview ? <><img src={preview} alt="Garment reference" /><span className="replace">Replace image</span></> : <><span className="upload-icon">↑</span><strong>Drop an image here</strong><span>or browse · JPG, PNG, WebP · up to 12 MB</span></>}
      </label>
    </section>
    <section className="form-section"><div className="section-heading"><span className="step">02</span><div><h3>Add a little context</h3><p>Optional details help tailor the suggestion.</p></div></div>
      <div className="fields two-col">
        <label>Garment type<select value={category} onChange={e => setCategory(e.target.value)}>{['Not sure', 'Blouse / shirt', 'Dress', 'Skirt', 'Trousers', 'Jacket / coat', 'Other'].map(x => <option key={x}>{x}</option>)}</select></label>
        <label>Fabric<select value={fabric} onChange={e => setFabric(e.target.value)}>{['Not sure', 'Lightweight woven', 'Medium-weight woven', 'Knit / stretch', 'Denim / canvas', 'Other'].map(x => <option key={x}>{x}</option>)}</select></label>
        <label>Skill level<select value={skill} onChange={e => setSkill(e.target.value)}>{['Beginner', 'Confident beginner', 'Intermediate', 'Advanced'].map(x => <option key={x}>{x}</option>)}</select></label>
        <label>Units<select value={unit} onChange={e => setUnit(e.target.value)}>{units.map(x => <option key={x}>{x}</option>)}</select></label>
      </div>
      <div className="measure-title"><strong>Measurements</strong><span>optional · {unit}</span></div>
      <div className="fields four-col">{measurementLabels.map(([key, label]) => <label key={key}>{label}<input type="number" min="0" placeholder="—" value={measurements[key]} onChange={e => setMeasurements({ ...measurements, [key]: e.target.value })} /></label>)}</div>
    </section>
    <button className="primary-button" disabled={!canGenerate} onClick={generate}>{busy ? <><span className="spinner" /> Looking closely…</> : 'Generate pattern plan'}<span>↗</span></button>
    <p className="privacy">Your image is analyzed to create this plan. Don’t upload sensitive or personal images.</p>
    {error && <div className="error-box" role="alert">{error}<button onClick={generate}>Try again</button></div>}
    {busy && <div className="loading-card"><div className="loading-line"/><strong>Reading the visible details</strong><span>Identifying silhouette, likely pieces, and construction clues…</span></div>}
    {plan && <section className="result"><div className="result-top"><div><span className="eyebrow">YOUR FIRST DRAFT</span><h2>{plan.garment}</h2></div><span className="confidence">{plan.confidence}% confidence</span></div>{mock && <div className="demo-note">Demo preview — add an OpenAI API key in Vercel for image-based analysis.</div>}<p className="summary">{plan.summary}</p>
      <div className="result-meta"><span>✦ {plan.difficulty}</span><span>Single-image estimate</span></div>
      <div className="result-block"><h3>Suggested pattern pieces</h3>{plan.pieces.map((piece, i) => <article className="piece" key={i}><div className="piece-number">{String(i + 1).padStart(2, '0')}</div><div><strong>{piece.name}</strong><p>{piece.quantity} · {piece.cut}</p><small>{piece.notes}</small></div><span className="grain">↓</span></article>)}</div>
      <div className="result-block"><h3>Materials & notions</h3><ul>{plan.materials.map(x => <li key={x}>{x}</li>)}</ul></div>
      <div className="result-block"><h3>Construction outline</h3><ol>{plan.steps.map(x => <li key={x}>{x}</li>)}</ol></div>
      {[['Assumptions to check', plan.assumptions], ['Important limitations', plan.warnings]].map(([title, items]) => <div className="notice" key={title as string}><strong>{title as string}</strong><ul>{(items as string[]).map(x => <li key={x}>{x}</li>)}</ul></div>)}
      <button className="primary-button insert-button" onClick={insertPlan}>Add editable plan to canvas <span>↗</span></button>
    </section>}
    <footer>Pattern suggestions are not production-ready. Make a test garment and verify fit before cutting your fabric.</footer>
  </main>;
}
