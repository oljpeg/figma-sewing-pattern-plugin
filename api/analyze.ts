import OpenAI from 'openai';

const demoPlan = {
  garment: 'Relaxed woven blouse',
  summary: 'A loose-fitting blouse with a gently dropped shoulder and front opening. The image does not reveal the back or internal construction.',
  difficulty: 'Confident beginner', confidence: 68,
  pieces: [
    { name: 'Front bodice', quantity: '2 mirrored', cut: 'Main fabric', notes: 'Allow opening edge for buttons or facing.' },
    { name: 'Back bodice', quantity: '1 on fold', cut: 'Main fabric', notes: 'Back details inferred; verify against the garment.' },
    { name: 'Sleeve', quantity: '2 mirrored', cut: 'Main fabric', notes: 'Shape and length are approximate.' },
    { name: 'Neck facing', quantity: '2 mirrored', cut: 'Main or contrast fabric', notes: 'A simple facing is suggested where construction is unclear.' }
  ],
  materials: ['Lightweight woven fabric', 'Thread to match', 'Buttons or chosen closure', 'Interfacing (optional)'],
  steps: ['Trace and adjust pieces to measurements; add seam allowances.', 'Stay-stitch the neckline and sew shoulder seams.', 'Set sleeves, then sew side and sleeve seams.', 'Finish the neckline and front opening; add the closure.', 'Hem sleeves and body, then press.'],
  assumptions: ['Back view and internal finishing are not visible.', 'Exact dimensions cannot be recovered from one photo.', 'Make a test garment to check fit and ease.'],
  warnings: ['This is a planning suggestion, not a cut-ready pattern. Verify all dimensions and make a toile before cutting fashion fabric.']
};

const schema = {
  type: 'object', additionalProperties: false,
  properties: {
    garment: { type: 'string' }, summary: { type: 'string' }, difficulty: { type: 'string' }, confidence: { type: 'integer' },
    pieces: { type: 'array', items: { type: 'object', additionalProperties: false, properties: { name: { type: 'string' }, quantity: { type: 'string' }, cut: { type: 'string' }, notes: { type: 'string' } }, required: ['name','quantity','cut','notes'] } },
    materials: { type: 'array', items: { type: 'string' } }, steps: { type: 'array', items: { type: 'string' } }, assumptions: { type: 'array', items: { type: 'string' } }, warnings: { type: 'array', items: { type: 'string' } }
  }, required: ['garment','summary','difficulty','confidence','pieces','materials','steps','assumptions','warnings']
};

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST to analyze an image.' });
  const { image, category, fabric, skill, unit, measurements } = req.body || {};
  if (typeof image !== 'string' || !/^data:image\/(png|jpeg|webp);base64,/.test(image)) return res.status(400).json({ error: 'Upload a JPEG, PNG, or WebP image.' });
  if (image.length > 16_000_000) return res.status(413).json({ error: 'Image is too large. Please upload a smaller image.' });
  if (!process.env.OPENAI_API_KEY) return res.status(200).json({ plan: demoPlan, mock: true });
  try {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const result = await client.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      response_format: { type: 'json_schema', json_schema: { name: 'sewing_pattern_plan', strict: true, schema } },
      messages: [
        { role: 'system', content: 'You are a cautious sewing pattern planning assistant. Analyze only visible evidence in a single garment photo. Never claim exact dimensions, hidden construction, or a production-ready pattern. Label inferred details as assumptions and state uncertainty. Provide a useful, conservative planning suggestion, not instructions that could imply guaranteed fit. Confidence is an integer from 0 to 100. Include a warning to verify measurements and make a toile.' },
        { role: 'user', content: [
          { type: 'text', text: `Create a sewing pattern planning suggestion. User context: garment type=${category || 'unknown'}; fabric=${fabric || 'unknown'}; skill=${skill || 'unknown'}; units=${unit || 'cm'}; body/garment measurements=${JSON.stringify(measurements || {})}. Suggest likely pattern pieces, quantity and cutting orientation, materials, and a high-level construction outline. Separate uncertain/inferred details into assumptions. Keep wording concise.` },
          { type: 'image_url', image_url: { url: image, detail: 'high' } }
        ] }
      ], max_tokens: 1600
    });
    const content = result.choices[0]?.message?.content;
    if (!content) throw new Error('Empty model response');
    return res.status(200).json({ plan: JSON.parse(content), mock: false });
  } catch (error) {
    console.error('Pattern analysis error', error);
    return res.status(502).json({ error: 'Could not analyze the image right now. Please try again.' });
  }
}
