// Draws a shareable invite card (1080x1350 PNG) and saves it to the device, so
// a member can send the code as a picture in a text, a group chat or a message
// thread. Plain canvas, no library: the card carries the code, the link and who
// it is from, and nothing that needs the network.

const W = 1080;
const H = 1350;

function roundedRect(ctx, x, y, w, h, r) {
  if (typeof ctx.roundRect === 'function') {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// Breaks a long link across lines so it never runs off the card.
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = String(text).split('');
  let line = '';
  let cursor = y;
  for (const char of words) {
    const test = line + char;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cursor);
      line = char;
      cursor += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cursor);
  return cursor;
}

export async function downloadInviteCard({ code, link, senderName, personName }) {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#faf8f4';
  ctx.fillRect(0, 0, W, H);

  const band = ctx.createLinearGradient(0, 0, W, 300);
  band.addColorStop(0, '#165E5C');
  band.addColorStop(0.5, '#C94455');
  band.addColorStop(1, '#A86A14');
  ctx.fillStyle = band;
  ctx.fillRect(0, 0, W, 300);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 56px Inter, Arial, sans-serif';
  ctx.fillText('FinBump', 80, 150);
  ctx.font = '400 30px Inter, Arial, sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fillText('The little things are the big things', 80, 205);

  ctx.fillStyle = '#2a2320';
  ctx.font = '700 76px Inter, Arial, sans-serif';
  ctx.fillText("You're invited", 80, 460);

  ctx.fillStyle = '#6b7280';
  ctx.font = '400 34px Inter, Arial, sans-serif';
  const intro = personName
    ? `${senderName || 'Someone who loves you'} saved a place for ${personName}.`
    : `${senderName || 'Someone who loves you'} saved a place for you.`;
  wrapText(ctx, intro, 80, 530, W - 160, 46);

  // Code card
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#e5e7eb';
  ctx.lineWidth = 3;
  roundedRect(ctx, 80, 640, W - 160, 300, 32);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#d07b6c';
  ctx.font = '700 26px Inter, Arial, sans-serif';
  ctx.fillText('INVITE CODE', 120, 715);

  ctx.fillStyle = '#2a2320';
  ctx.font = '700 88px Inter, Arial, sans-serif';
  ctx.fillText(code || 'Open the app', 120, 820);

  ctx.fillStyle = '#6b7280';
  ctx.font = '400 28px Inter, Arial, sans-serif';
  ctx.fillText('Their Premium is already covered.', 120, 890);

  // Link
  ctx.fillStyle = '#2a2320';
  ctx.font = '400 30px Inter, Arial, sans-serif';
  const endY = wrapText(ctx, link || '', 80, 1030, W - 160, 42);

  ctx.fillStyle = '#6b7280';
  ctx.font = '400 26px Inter, Arial, sans-serif';
  ctx.fillText('Tap the link, or enter the code in FinBump.', 80, Math.max(endY + 90, 1200));

  ctx.fillStyle = '#d07b6c';
  ctx.font = '700 28px Inter, Arial, sans-serif';
  ctx.fillText('FinBump', 80, H - 70);

  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('Could not draw the invite card.');

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `finbump-invite${code ? `-${code}` : ''}.png`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}