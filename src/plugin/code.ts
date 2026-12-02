figma.showUI(__html__, { width: 400, height: 760, themeColors: true });

figma.ui.onmessage = async (message: { type?: string; plan?: any }) => {
  if (message.type === 'CLOSE') { figma.closePlugin(); return; }
  if (message.type !== 'INSERT_PLAN' || !message.plan) return;
  const plan = message.plan;
  await figma.loadFontAsync({ family: 'Inter', style: 'Regular' });
  await figma.loadFontAsync({ family: 'Inter', style: 'Medium' });
  await figma.loadFontAsync({ family: 'Inter', style: 'Bold' });

  const board = figma.createFrame();
  board.name = `Pattern plan — ${plan.garment || 'Garment'}`;
  board.resize(1000, 1300);
  board.layoutMode = 'VERTICAL';
  board.primaryAxisSizingMode = 'AUTO';
  board.counterAxisSizingMode = 'FIXED';
  board.itemSpacing = 24;
  board.paddingTop = board.paddingBottom = board.paddingLeft = board.paddingRight = 56;
  board.fills = [{ type: 'SOLID', color: { r: 0.98, g: 0.97, b: 0.94 } }];
  board.cornerRadius = 16;

  const addText = (parent: FrameNode, text: string, size: number, style: 'Regular'|'Medium'|'Bold' = 'Regular', color = {r:0.16,g:0.17,b:0.15}) => {
    const node = figma.createText(); node.fontName = { family: 'Inter', style }; node.fontSize = size; node.characters = text; node.fills = [{type:'SOLID',color}]; node.textAutoResize = 'HEIGHT'; node.resize(888, node.height); parent.appendChild(node); return node;
  };
  addText(board, 'SEWING PATTERN PLAN  ·  AI-ASSISTED DRAFT', 13, 'Bold', {r:0.74,g:0.36,b:0.26});
  addText(board, plan.garment || 'Garment pattern plan', 36, 'Bold');
  addText(board, plan.summary || '', 16, 'Regular', {r:0.39,g:0.4,b:0.37});
  addText(board, `DIFFICULTY  ${plan.difficulty || 'To be assessed'}     ·     CONFIDENCE  ${plan.confidence ?? '—'}%`, 13, 'Medium', {r:0.34,g:0.43,b:0.32});
  addText(board, 'SUGGESTED PATTERN PIECES', 17, 'Bold');
  for (const [index, piece] of (plan.pieces || []).entries()) {
    addText(board, `${String(index + 1).padStart(2, '0')}  ${piece.name}  ·  ${piece.quantity}`, 16, 'Bold');
    addText(board, `${piece.cut}. ${piece.notes}`, 13, 'Regular', {r:0.39,g:0.4,b:0.37});
  }
  addText(board, 'MATERIALS & NOTIONS', 17, 'Bold');
  for (const item of plan.materials || []) addText(board, `•  ${item}`, 14);
  addText(board, 'CONSTRUCTION OUTLINE', 17, 'Bold');
  for (const [index, step] of (plan.steps || []).entries()) addText(board, `${index + 1}.  ${step}`, 14);
  addText(board, 'ASSUMPTIONS TO CHECK', 17, 'Bold');
  for (const item of plan.assumptions || []) addText(board, `•  ${item}`, 13, 'Regular', {r:0.39,g:0.4,b:0.37});
  addText(board, 'LIMITATION', 13, 'Bold', {r:0.74,g:0.36,b:0.26});
  for (const item of plan.warnings || []) addText(board, item, 13, 'Regular', {r:0.39,g:0.4,b:0.37});
  figma.currentPage.appendChild(board);
  figma.viewport.scrollAndZoomIntoView([board]);
  figma.notify('Editable sewing plan added to the canvas.');
};
